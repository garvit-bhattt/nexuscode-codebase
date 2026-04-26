import re

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'r') as f:
    content = f.read()

# The file has a </style> tag somewhere around line 1000, and then raw CSS after it.
# Let's split by </style> and move everything after it inside.
parts = content.split('</style>')

if len(parts) >= 2:
    # the last part is the raw CSS
    raw_css = parts[-1].strip()
    
    # Let's write some NEW sleek CSS for the submissions and editorial
    new_css = """
.nexus-tabs {
  display: flex;
  background: transparent;
}
.nexus-tabs .tab-item {
  background: transparent;
  border: none;
  padding: 8px 4px;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}
.nexus-tabs .tab-item:hover { color: #fafafa; }
.nexus-tabs .tab-item.active { color: #6366f1; }
.nexus-tabs .tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: #6366f1;
  border-radius: 2px 2px 0 0;
}
.nexus-info-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}
.info-card {
  background: rgba(255, 255, 255, 0.02);
  padding: 14px 20px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background 0.2s;
}
.info-card:hover {
  background: rgba(255, 255, 255, 0.04);
}
.info-card label {
  font-size: 13px;
  color: #a1a1aa;
  font-weight: 500;
  margin: 0;
}
.info-card .value {
  font-size: 15px;
  color: #fafafa;
  font-weight: 600;
}
.diff-low { color: #10b981; }
.diff-mid { color: #f59e0b; }
.diff-high { color: #ef4444; }

/* Submissions Sleek Design */
.submission-panel-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.inner-tabs {
  display: flex;
  background: rgba(0, 0, 0, 0.2);
  padding: 4px;
  border-radius: 8px;
  margin-bottom: 16px;
  width: fit-content;
}
.inner-tab {
  background: transparent;
  color: #71717a;
  border: none;
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.inner-tab.active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.submission-list-view .nexus-table {
  background: transparent !important;
}
.nexus-table th {
  background: rgba(255, 255, 255, 0.03) !important;
  color: #a1a1aa !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}
.nexus-table td {
  background: transparent !important;
  color: #e4e4e7 !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03) !important;
}
.nexus-table tr:hover td {
  background: rgba(255, 255, 255, 0.02) !important;
}

.older-submissions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.submission-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.submission-row:hover {
  background: rgba(255, 255, 255, 0.05);
  transform: translateY(-1px);
  border-color: rgba(99, 102, 241, 0.3);
}
.row-details {
  display: flex;
  align-items: center;
  gap: 16px;
}
.row-time { color: #a1a1aa; font-size: 12px; }
.row-metrics { color: #71717a; font-size: 12px; font-family: monospace; }
.row-language { 
  font-size: 11px; 
  padding: 2px 8px; 
  background: rgba(99, 102, 241, 0.15); 
  color: #818cf8; 
  border-radius: 4px;
}

/* Editorial Sleek Design */
.editorial-view .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.1);
  text-align: center;
  color: #a1a1aa;
}
.action-btn.unlock-btn {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
  transition: all 0.2s ease;
  margin-top: 16px;
}
.action-btn.unlock-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
}

/* Detailed Submission View */
.submission-detail-view {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
}
.verdict-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
}
.verdict-banner.verdict-ac { background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); }
.verdict-banner.verdict-err { background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); }
.verdict-banner.verdict-ce { background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2); }
.back-btn-banner {
  background: transparent;
  border: none;
  color: inherit;
  font-size: 20px;
  cursor: pointer;
  opacity: 0.7;
}
.back-btn-banner:hover { opacity: 1; }
.verdict-title { font-size: 20px; font-weight: 700; margin: 0; }
.submission-timestamp { font-size: 12px; opacity: 0.8; margin: 4px 0 0 0; }
.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}
.metric-card {
  background: rgba(0, 0, 0, 0.2);
  padding: 16px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.metric-card label { color: #a1a1aa; font-size: 12px; font-weight: 600; text-transform: uppercase; }
.metric-card .metric-value { font-size: 24px; font-weight: 700; color: #fafafa; margin-top: 8px; }
.code-preview-section {
  background: #1e1e1e;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.nexus-code-block {
  margin: 0;
  padding: 16px;
  font-family: 'Fira Code', monospace;
  font-size: 13px;
  color: #d4d4d4;
  overflow-x: auto;
}
.copy-tiny-btn {
  background: transparent;
  color: #a1a1aa;
  border: none;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}
.copy-tiny-btn:hover { color: #fff; }
"""
    
    # Reconstruct the file with the new CSS INSIDE the style block
    new_content = parts[0] + "\n" + new_css + "\n</style>\n"
    
    with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'w') as f:
        f.write(new_content)
    print("Fixed CSS!")
