#!/usr/bin/env python3
"""
NexusCode Auto-Scaler for Judge0 Workers
=========================================
Monitors Redis queue depth and automatically scales Judge0 workers up/down.

Usage:
    python scripts/autoscaler.py                    # Run with default config
    python scripts/autoscaler.py --config custom.json  # Custom config
    python scripts/autoscaler.py --dry-run          # Test mode (no actual scaling)
"""

import json
import logging
import os
import subprocess
import sys
import time
import argparse
from datetime import datetime, timedelta
from pathlib import Path

# Try to import redis, provide helpful message if missing
try:
    import redis
except ImportError:
    print("❌ Redis package not installed. Run: pip install redis")
    sys.exit(1)


class AutoScaler:
    """Manages automatic scaling of Judge0 workers based on queue depth."""
    
    def __init__(self, config_path: str, dry_run: bool = False):
        self.config = self._load_config(config_path)
        self.dry_run = dry_run
        self.current_workers = 1
        self.last_scale_up = datetime.min
        self.last_scale_down = datetime.min
        
        # Setup logging
        log_level = getattr(logging, self.config.get("log_level", "INFO"))
        logging.basicConfig(
            level=log_level,
            format='[%(asctime)s] %(levelname)s | %(message)s',
            datefmt='%H:%M:%S'
        )
        self.logger = logging.getLogger("autoscaler")
        
        # Connect to Redis
        redis_url = self.config.get("redis_url", "redis://localhost:6379/0")
        self.redis_client = redis.from_url(redis_url)
        
        self.logger.info(f"🚀 Auto-Scaler initialized")
        self.logger.info(f"   Min workers: {self.config['min_workers']}")
        self.logger.info(f"   Max workers: {self.config['max_workers']}")
        self.logger.info(f"   Scale up threshold: {self.config['scale_up_threshold']} pending")
        self.logger.info(f"   Dry run: {dry_run}")
    
    def _load_config(self, path: str) -> dict:
        """Load configuration from JSON file."""
        config_path = Path(path)
        if not config_path.exists():
            raise FileNotFoundError(f"Config file not found: {path}")
        
        with open(config_path) as f:
            return json.load(f)
    
    def get_queue_depth(self) -> int:
        """Get number of pending submissions in Judge0 Redis queue."""
        try:
            # Judge0 uses Sidekiq which stores jobs in Redis lists
            # The queue name is typically 'queue:default' for Judge0
            queue_keys = [
                "queue:default",
                "queue:critical", 
                "queue:low",
                "resque:queue:submissions",
                "bull:submissions:waiting"
            ]
            
            total_pending = 0
            for key in queue_keys:
                try:
                    length = self.redis_client.llen(key)
                    total_pending += length
                except:
                    pass
            
            # Also check for any keys matching judge0 patterns
            try:
                for key in self.redis_client.scan_iter(match="*queue*"):
                    key_type = self.redis_client.type(key)
                    if key_type == b'list':
                        total_pending += self.redis_client.llen(key)
            except:
                pass
            
            return total_pending
            
        except redis.ConnectionError as e:
            self.logger.error(f"❌ Redis connection failed: {e}")
            return 0
    
    def get_current_worker_count(self) -> int:
        """Get current number of running Judge0 workers."""
        try:
            project = self.config.get("compose_project", "oj")
            service = self.config.get("worker_service", "judge0-worker")
            
            # Use docker-compose ps to count running instances
            result = subprocess.run(
                ["docker", "ps", "--filter", f"name={project}.*{service}", "--format", "{{.Names}}"],
                capture_output=True,
                text=True
            )
            
            if result.returncode == 0:
                workers = [w for w in result.stdout.strip().split('\n') if w]
                return max(len(workers), 1)
            
            return 1
            
        except Exception as e:
            self.logger.error(f"Error getting worker count: {e}")
            return 1
    
    def scale_workers(self, target_count: int) -> bool:
        """Scale workers to target count using docker-compose."""
        try:
            compose_file = self.config.get("compose_file", "docker-compose.yml")
            project = self.config.get("compose_project", "oj")
            service = self.config.get("worker_service", "judge0-worker")
            
            # Find the project root (where docker-compose.yml is)
            script_dir = Path(__file__).parent
            project_root = script_dir.parent
            compose_path = project_root / compose_file
            
            if not compose_path.exists():
                self.logger.error(f"Compose file not found: {compose_path}")
                return False
            
            cmd = [
                "docker-compose",
                "-f", str(compose_path),
                "-p", project,
                "up", "-d",
                "--scale", f"{service}={target_count}",
                "--no-recreate",
                service
            ]
            
            if self.dry_run:
                self.logger.info(f"🔧 [DRY RUN] Would execute: {' '.join(cmd)}")
                return True
            
            result = subprocess.run(cmd, capture_output=True, text=True, cwd=str(project_root))
            
            if result.returncode == 0:
                self.current_workers = target_count
                return True
            else:
                self.logger.error(f"Scale command failed: {result.stderr}")
                return False
                
        except Exception as e:
            self.logger.error(f"Error scaling workers: {e}")
            return False
    
    def calculate_target_workers(self, queue_depth: int) -> int:
        """Calculate optimal number of workers based on queue depth."""
        min_workers = self.config["min_workers"]
        max_workers = self.config["max_workers"]
        scale_up_threshold = self.config["scale_up_threshold"]
        
        if queue_depth == 0:
            return min_workers
        elif queue_depth <= scale_up_threshold:
            return self.current_workers  # Maintain current
        elif queue_depth <= 20:
            return min(self.current_workers + 1, max_workers)
        elif queue_depth <= 50:
            return min(self.current_workers + 2, max_workers)
        else:
            return max_workers
    
    def can_scale_up(self) -> bool:
        """Check if enough time has passed since last scale up."""
        cooldown = timedelta(seconds=self.config["scale_up_cooldown_seconds"])
        return datetime.now() - self.last_scale_up > cooldown
    
    def can_scale_down(self) -> bool:
        """Check if enough time has passed since last scale down."""
        cooldown = timedelta(seconds=self.config["scale_down_cooldown_seconds"])
        return datetime.now() - self.last_scale_down > cooldown
    
    def run(self):
        """Main loop - monitor queue and scale workers."""
        self.logger.info("📊 Starting monitoring loop...")
        
        # Get initial worker count
        self.current_workers = self.get_current_worker_count()
        self.logger.info(f"📦 Current workers: {self.current_workers}")
        
        check_interval = self.config.get("check_interval_seconds", 5)
        
        while True:
            try:
                # Get current queue depth
                queue_depth = self.get_queue_depth()
                current_workers = self.get_current_worker_count()
                target_workers = self.calculate_target_workers(queue_depth)
                
                # Log status
                status = "🟢" if queue_depth == 0 else "🟡" if queue_depth < 10 else "🔴"
                self.logger.info(
                    f"{status} Queue: {queue_depth} | Workers: {current_workers} | Target: {target_workers}"
                )
                
                # Scale up if needed
                if target_workers > current_workers and self.can_scale_up():
                    self.logger.info(f"⬆️  SCALING UP: {current_workers} → {target_workers}")
                    if self.scale_workers(target_workers):
                        self.last_scale_up = datetime.now()
                        self.logger.info(f"✅ Scaled to {target_workers} workers")
                
                # Scale down if queue is empty
                elif target_workers < current_workers and self.can_scale_down():
                    self.logger.info(f"⬇️  SCALING DOWN: {current_workers} → {target_workers}")
                    if self.scale_workers(target_workers):
                        self.last_scale_down = datetime.now()
                        self.logger.info(f"✅ Scaled to {target_workers} workers")
                
                time.sleep(check_interval)
                
            except KeyboardInterrupt:
                self.logger.info("👋 Auto-scaler stopped")
                break
            except Exception as e:
                self.logger.error(f"Error in monitoring loop: {e}")
                time.sleep(check_interval)


def main():
    parser = argparse.ArgumentParser(description="NexusCode Judge0 Worker Auto-Scaler")
    parser.add_argument(
        "--config",
        default="autoscaler.config.json",
        help="Path to config file (default: autoscaler.config.json)"
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Test mode - don't actually scale, just log what would happen"
    )
    
    args = parser.parse_args()
    
    # Find config file
    config_path = Path(args.config)
    if not config_path.is_absolute():
        # Check in current dir and project root
        if not config_path.exists():
            script_dir = Path(__file__).parent
            project_root = script_dir.parent
            config_path = project_root / args.config
    
    try:
        scaler = AutoScaler(str(config_path), dry_run=args.dry_run)
        scaler.run()
    except FileNotFoundError as e:
        print(f"❌ {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Failed to start auto-scaler: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
