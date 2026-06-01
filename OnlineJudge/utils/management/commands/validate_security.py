"""
Django management command for security configuration validation.

Usage:
    python manage.py validate_security

This command validates all security-critical settings and outputs a
human-readable report. It exits with code 1 on failure, 0 on success.
"""

from django.core.management.base import BaseCommand
from utils.security_validation import security_validator


class Command(BaseCommand):
    """
    Validate security configuration.
    
    This command runs all security validation checks and outputs a
    comprehensive report. It's useful for:
    - Pre-deployment validation
    - CI/CD pipeline checks
    - Manual security audits
    - Troubleshooting configuration issues
    """
    
    help = 'Validate security configuration settings'
    
    def add_arguments(self, parser):
        """Add command arguments."""
        parser.add_argument(
            '--quiet',
            action='store_true',
            help='Only output errors and warnings, not the full report',
        )
        parser.add_argument(
            '--json',
            action='store_true',
            help='Output results in JSON format',
        )
    
    def handle(self, *args, **options):
        """Execute the command."""
        quiet = options.get('quiet', False)
        json_output = options.get('json', False)
        
        # Run validation
        is_valid, errors, warnings = security_validator.validate_all()
        
        # Output results
        if json_output:
            self._output_json(is_valid, errors, warnings)
        elif quiet:
            self._output_quiet(errors, warnings)
        else:
            self._output_full_report()
        
        # Exit with appropriate code
        if not is_valid:
            self.stdout.write(self.style.ERROR('\nValidation FAILED'))
            exit(1)
        else:
            self.stdout.write(self.style.SUCCESS('\nValidation PASSED'))
            exit(0)
    
    def _output_full_report(self):
        """Output full validation report."""
        report = security_validator.get_report()
        self.stdout.write(report)
    
    def _output_quiet(self, errors, warnings):
        """Output only errors and warnings."""
        if errors:
            self.stdout.write(self.style.ERROR(f'\nCritical Errors ({len(errors)}):'))
            for error in errors:
                self.stdout.write(self.style.ERROR(f'  • {error}'))
        
        if warnings:
            self.stdout.write(self.style.WARNING(f'\nWarnings ({len(warnings)}):'))
            for warning in warnings:
                self.stdout.write(self.style.WARNING(f'  • {warning}'))
        
        if not errors and not warnings:
            self.stdout.write(self.style.SUCCESS('✓ All security checks passed!'))
    
    def _output_json(self, is_valid, errors, warnings):
        """Output results in JSON format."""
        import json
        
        result = {
            'valid': is_valid,
            'errors': [str(e) for e in errors],
            'warnings': [str(w) for w in warnings],
            'environment': 'production' if security_validator.is_production else 'development'
        }
        
        self.stdout.write(json.dumps(result, indent=2))
