"""
PDF Export for Student Report Card
Generates a comprehensive PDF with student personal details and academic analytics
"""

from io import BytesIO
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view

from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer,
    PageBreak, Image as RLImage
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

import matplotlib
matplotlib.use('Agg')  # Non-GUI backend
import matplotlib.pyplot as plt
import numpy as np
from datetime import datetime, timedelta

from account.models import User
from account.decorators import super_admin_required
from account.views.report_card import StudentReportCardAPI


# Chart Generation Helper Functions
def create_difficulty_chart(problem_analytics):
    """Generate difficulty distribution pie chart"""
    try:
        difficulties = problem_analytics['by_difficulty']
        sizes = [
            difficulties.get('Easy', {}).get('solved', 0),
            difficulties.get('Medium', {}).get('solved', 0),
            difficulties.get('Hard', {}).get('solved', 0)
        ]
        
        if sum(sizes) == 0:
            return None
        
        labels = ['Easy', 'Medium', 'Hard']
        colors_map = ['#67C23A', '#E6A23C', '#F56C6C']
        
        fig, ax = plt.subplots(figsize=(4, 4))
        wedges, texts, autotexts = ax.pie(
            sizes, 
            labels=labels, 
            colors=colors_map, 
            autopct='%1.1f%%',
            startangle=90
        )
        
        for text in texts:
            text.set_fontsize(10)
        for autotext in autotexts:
            autotext.set_color('white')
            autotext.set_fontweight('bold')
            autotext.set_fontsize(9)
        
        ax.set_title('Problems by Difficulty', fontsize=12, fontweight='bold', pad=20)
        
        img_buffer = BytesIO()
        plt.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight', facecolor='white')
        img_buffer.seek(0)
        plt.close()
        
        return img_buffer
    except Exception as e:
        print(f"Error creating difficulty chart: {e}")
        return None


def create_language_chart(problem_analytics):
    """Generate language preference pie chart"""
    try:
        languages = problem_analytics.get('language_preference', [])
        if not languages or len(languages) == 0:
            return None
        
        # Top 5 languages
        top_languages = languages[:5]
        labels = [l['language'] for l in top_languages]
        sizes = [l['count'] for l in top_languages]
        
        fig, ax = plt.subplots(figsize=(4, 4))
        wedges, texts, autotexts = ax.pie(
            sizes,
            labels=labels,
            autopct='%1.1f%%',
            startangle=90
        )
        
        for text in texts:
            text.set_fontsize(10)
        for autotext in autotexts:
            autotext.set_color('white')
            autotext.set_fontweight('bold')
            autotext.set_fontsize(9)
        
        ax.set_title('Language Preference', fontsize=12, fontweight='bold', pad=20)
        
        img_buffer = BytesIO()
        plt.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight', facecolor='white')
        img_buffer.seek(0)
        plt.close()
        
        return img_buffer
    except Exception as e:
        print(f"Error creating language chart: {e}")
        return None


def create_rank_trend_chart(contest_performance):
    """Generate contest rank trend line chart"""
    try:
        contests = contest_performance.get('contests', [])
        if not contests or len(contests) == 0:
            return None
        
        # Sort by date and take last 10
        sorted_contests = sorted(contests, key=lambda x: x['date'])[-10:]
        
        dates = [c['date'][:10] for c in sorted_contests]
        ranks = [c['rank'] for c in sorted_contests]
        
        fig, ax = plt.subplots(figsize=(6, 3))
        ax.plot(dates, ranks, marker='o', color='#409EFF', linewidth=2, markersize=6)
        ax.set_title('Contest Rank Trend (Lower is Better)', fontsize=11, fontweight='bold')
        ax.set_ylabel('Rank', fontsize=10)
        ax.grid(True, alpha=0.3, linestyle='--')
        ax.invert_yaxis()  # Lower rank = better
        
        # Rotate x-axis labels
        plt.xticks(rotation=45, ha='right', fontsize=8)
        plt.yticks(fontsize=9)
        
        img_buffer = BytesIO()
        plt.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight', facecolor='white')
        img_buffer.seek(0)
        plt.close()
        
        return img_buffer
    except Exception as e:
        print(f"Error creating rank trend chart: {e}")
        return None


def create_activity_summary_chart(time_analytics):
    """Generate activity summary bar chart"""
    try:
        peak_hours = time_analytics.get('peak_hours', [])
        if not peak_hours or len(peak_hours) == 0:
            return None
        
        # Top 10 peak hours
        top_hours = peak_hours[:10]
        hours = [f"{h['hour']:02d}:00" for h in top_hours]
        submissions = [h['submissions'] for h in top_hours]
        
        fig, ax = plt.subplots(figsize=(6, 3))
        bars = ax.bar(hours, submissions, color='#67C23A', alpha=0.8)
        
        ax.set_title('Top Activity Hours', fontsize=11, fontweight='bold')
        ax.set_ylabel('Submissions', fontsize=10)
        ax.set_xlabel('Hour of Day', fontsize=10)
        ax.grid(True, alpha=0.3, axis='y', linestyle='--')
        
        plt.xticks(rotation=45, ha='right', fontsize=8)
        plt.yticks(fontsize=9)
        
        img_buffer = BytesIO()
        plt.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight', facecolor='white')
        img_buffer.seek(0)
        plt.close()
        
        return img_buffer
    except Exception as e:
        print(f"Error creating activity chart: {e}")
        return None


class ReportCardPDFGenerator:
    """Generate professional PDF reports for student performance"""
    
    def __init__(self, username):
        self.username = username
        self.user = get_object_or_404(User, username=username)
        self.profile = self.user.userprofile
        
        # Get all report data
        api = StudentReportCardAPI()
        self.data = {
            'student': api._get_student_info(self.user, self.profile),
            'overview': api._get_overview_stats(self.user, self.profile),
            'comparative': api._get_comparative_stats(self.user, self.profile),
            'contest_performance': api._get_contest_performance(self.user),
            'problem_analytics': api._get_problem_analytics(self.user, self.profile),
            'time_analytics': api._get_time_analytics(self.user),
        }
        
        # Setup styles
        self.styles = getSampleStyleSheet()
        self.setup_custom_styles()
        
    def setup_custom_styles(self):
        """Create custom paragraph styles"""
        # Title style
        self.styles.add(ParagraphStyle(
            name='ReportTitle',
            parent=self.styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#2c3e50'),
            spaceAfter=30,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        ))
        
        # Section header
        self.styles.add(ParagraphStyle(
            name='SectionHeader',
            parent=self.styles['Heading2'],
            fontSize=16,
            textColor=colors.HexColor('#34495e'),
            spaceAfter=12,
            spaceBefore=20,
            fontName='Helvetica-Bold',
            borderWidth=1,
            borderColor=colors.HexColor('#3498db'),
            borderPadding=5,
            backColor=colors.HexColor('#ecf0f1')
        ))
        
        # Student name
        self.styles.add(ParagraphStyle(
            name='StudentName',
            parent=self.styles['Heading2'],
            fontSize=18,
            textColor=colors.HexColor('#2980b9'),
            spaceAfter=8,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        ))
    
    def generate(self):
        """Generate the complete PDF report"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=0.75*inch,
            leftMargin=0.75*inch,
            topMargin=0.75*inch,
            bottomMargin=0.75*inch
        )
        
        # Build document content
        story = []
        
        # Header
        story.extend(self._build_header())
        
        # Personal Details
        story.extend(self._build_personal_details())
        
        # Overview Stats
        story.extend(self._build_overview_section())
        
        # Contest Performance
        story.extend(self._build_contest_section())
        
        # Problem Analytics
        story.extend(self._build_problem_section())
        
        # Activity Patterns
        story.extend(self._build_activity_section())
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        return buffer
    
    def _build_header(self):
        """Build report header with title and date"""
        elements = []
        
        # Title
        elements.append(Paragraph(
            "Student Performance Report Card",
            self.styles['ReportTitle']
        ))
        
        # Generated date
        from datetime import datetime
        date_str = datetime.now().strftime("%B %d, %Y")
        elements.append(Paragraph(
            f"Generated on {date_str}",
            self.styles['Normal']
        ))
        elements.append(Spacer(1, 0.3*inch))
        
        return elements
    
    def _build_personal_details(self):
        """Build personal information section"""
        elements = []
        student = self.data['student']
        
        # Section header
        elements.append(Paragraph(
            "📋 Personal Details",
            self.styles['SectionHeader']
        ))
        
        # Student name (prominent)
        elements.append(Paragraph(
            student['real_name'] or student['username'],
            self.styles['StudentName']
        ))
        
        # Personal info table
        info_data = [
            ['Username:', student['username']],
            ['Email:', student.get('email', 'N/A')],
            ['Joined:', student['joined_date'][:10]],
            ['Active Days:', str(student['active_days'])],
            ['Current Streak:', f"{student['current_streak']} days"],
            ['Longest Streak:', f"{student['longest_streak']} days"],
        ]
        
        table = Table(info_data, colWidths=[2*inch, 4*inch])
        table.setStyle(TableStyle([
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('FONT', (1, 0), (1, -1), 'Helvetica', 10),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#7f8c8d')),
            ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#2c3e50')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('LEFTPADDING', (0, 0), (-1, -1), 12),
            ('RIGHTPADDING', (0, 0), (-1, -1), 12),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ]))
        
        elements.append(table)
        elements.append(Spacer(1, 0.3*inch))
        
        return elements
    
    def _build_overview_section(self):
        """Build overview statistics section"""
        elements = []
        overview = self.data['overview']
        comparative = self.data['comparative']
        
        elements.append(Paragraph(
            "📊 Performance Overview",
            self.styles['SectionHeader']
        ))
        
        # Key metrics in a grid
        metrics_data = [
            ['Metric', 'Student', 'Class Avg', 'Status'],
            [
                'Problems Solved',
                f"{overview['problems_solved']} / {overview['total_problems']}",
                str(comparative['class_average']['problems_solved']),
                '✓' if overview['problems_solved'] >= comparative['class_average']['problems_solved'] else '○'
            ],
            [
                'Acceptance Rate',
                f"{overview['acceptance_rate']}%",
                f"{comparative['class_average']['acceptance_rate']}%",
                '✓' if overview['acceptance_rate'] >= comparative['class_average']['acceptance_rate'] else '○'
            ],
            [
                'Total Submissions',
                str(overview['total_submissions']),
                '-',
                '-'
            ],
            [
                'Contest Participation',
                str(overview['contest_participation']),
                str(comparative['class_average']['contest_participation']),
                '✓' if overview['contest_participation'] >= comparative['class_average']['contest_participation'] else '○'
            ],
            [
                'Global Rank',
                f"#{overview['global_rank']} (Top {overview['rank_percentile']}%)",
                '-',
                '-'
            ],
        ]
        
        table = Table(metrics_data, colWidths=[2*inch, 1.8*inch, 1.4*inch, 0.8*inch])
        table.setStyle(TableStyle([
            # Header row
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3498db')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 11),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            
            # Data rows
            ('FONT', (0, 1), (0, -1), 'Helvetica-Bold', 9),
            ('FONT', (1, 1), (-1, -1), 'Helvetica', 9),
            ('ALIGN', (1, 1), (-1, -1), 'CENTER'),
            
            # Grid
            ('GRID', (0, 0), (-1, -1), 1, colors.grey),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            
            # Alternating row colors
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
        ]))
        
        elements.append(table)
        elements.append(Spacer(1, 0.3*inch))
        
        return elements
    
    def _build_contest_section(self):
        """Build contest performance section"""
        elements = []
        contest = self.data['contest_performance']
        
        elements.append(Paragraph(
            "🏆 Contest Performance",
            self.styles['SectionHeader']
        ))
        
        # Summary
        summary_text = f"""
        <b>Total Contests:</b> {contest['total_contests']}<br/>
        <b>Best Rank:</b> #{contest['best_rank'] if contest['best_rank'] > 0 else 'N/A'}<br/>
        <b>Average Rank:</b> {contest['average_rank'] if contest['average_rank'] > 0 else 'N/A'}
        """
        elements.append(Paragraph(summary_text, self.styles['Normal']))
        elements.append(Spacer(1, 0.2*inch))
        
        # Add Rank Trend Chart
        chart_buffer = create_rank_trend_chart(contest)
        if chart_buffer:
            img = RLImage(chart_buffer, width=6*inch, height=3*inch)
            img.hAlign = 'CENTER'
            elements.append(img)
            elements.append(Spacer(1, 0.2*inch))
        
        # Top 5 contests table
        if contest['contests'] and len(contest['contests']) > 0:
            elements.append(Paragraph("<b>Recent Contests:</b>", self.styles['Normal']))
            
            contest_data = [['Contest', 'Date', 'Rank', 'Solved', 'Score']]
            for c in contest['contests'][:5]:  # Top 5
                contest_data.append([
                    c['title'][:30] + '...' if len(c['title']) > 30 else c['title'],
                    c['date'][:10],
                    f"#{c['rank']}",
                    str(c['problems_solved']),
                    str(c['score'])
                ])
            
            table = Table(contest_data, colWidths=[2.5*inch, 1*inch, 0.8*inch, 0.8*inch, 0.9*inch])
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f39c12')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 10),
                ('FONT', (0, 1), (-1, -1), 'Helvetica', 9),
                ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
                ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ]))
            
            elements.append(table)
        else:
            elements.append(Paragraph(
                "<i>No contest participation yet.</i>",
                self.styles['Normal']
            ))
        
        elements.append(Spacer(1, 0.3*inch))
        return elements
    
    def _build_problem_section(self):
        """Build problem analytics section"""
        elements = []
        problems = self.data['problem_analytics']
        
        elements.append(Paragraph(
            "💡 Problem Solving Analytics",
            self.styles['SectionHeader']
        ))
        
        # Charts Row (Side by side Difficulty and Language)
        diff_img_buffer = create_difficulty_chart(problems)
        lang_img_buffer = create_language_chart(problems)
        
        if diff_img_buffer or lang_img_buffer:
            chart_data = []
            row = []
            if diff_img_buffer:
                img = RLImage(diff_img_buffer, width=3*inch, height=3*inch)
                row.append(img)
            if lang_img_buffer:
                img = RLImage(lang_img_buffer, width=3*inch, height=3*inch)
                row.append(img)
            
            if row:
                chart_data.append(row)
                chart_table = Table(chart_data, colWidths=[3.2*inch, 3.2*inch])
                chart_table.setStyle(TableStyle([
                    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ]))
                elements.append(chart_table)
                elements.append(Spacer(1, 0.2*inch))
        
        # Difficulty breakdown table
        diff_data = [['Difficulty', 'Solved', 'Total', 'Accuracy']]
        for difficulty in ['Easy', 'Medium', 'Hard']:
            d = problems['by_difficulty'].get(difficulty, {})
            diff_data.append([
                difficulty,
                str(d.get('solved', 0)),
                str(d.get('total', 0)),
                f"{d.get('accuracy', 0)}%"
            ])
        
        table = Table(diff_data, colWidths=[1.5*inch, 1.3*inch, 1.3*inch, 1.9*inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#27ae60')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 10),
            ('FONT', (0, 1), (-1, -1), 'Helvetica', 9),
            ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
            ('GRID', (0, 0), (-1, -1), 1, colors.grey),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        
        elements.append(table)
        elements.append(Spacer(1, 0.2*inch))
        
        # Language preference text
        if problems['language_preference']:
            elements.append(Paragraph("<b>Language Preference:</b>", self.styles['Normal']))
            lang_text = ", ".join([
                f"{l['language']} ({l['percentage']}%)"
                for l in problems['language_preference'][:5]
            ])
            elements.append(Paragraph(lang_text, self.styles['Normal']))
        
        elements.append(Spacer(1, 0.3*inch))
        return elements
    
    def _build_activity_section(self):
        """Build activity patterns section"""
        elements = []
        activity = self.data['time_analytics']
        
        elements.append(Paragraph(
            "📈 Activity Patterns",
            self.styles['SectionHeader']
        ))
        
        # Summary stats
        total_subs = sum(activity['submission_heatmap'].values()) if activity['submission_heatmap'] else 0
        active_days = len([v for v in activity['submission_heatmap'].values() if v > 0]) if activity['submission_heatmap'] else 0
        
        peak_hour_str = f"{activity['peak_hours'][0]['hour']}:00 ({activity['peak_hours'][0]['submissions']} submissions)" if activity['peak_hours'] else 'N/A'
        
        summary = f"""
        <b>Total Submissions (365d):</b> {total_subs}<br/>
        <b>Active Days:</b> {active_days}<br/>
        <b>Peak Hour:</b> {peak_hour_str}<br/>
        <b>Average Weekly Activity:</b> {sum(activity['weekly_trend']) / 7:.1f} submissions/day
        """
        
        elements.append(Paragraph(summary, self.styles['Normal']))
        elements.append(Spacer(1, 0.2*inch))
        
        # Add Activity Chart
        chart_buffer = create_activity_summary_chart(activity)
        if chart_buffer:
            img = RLImage(chart_buffer, width=6*inch, height=3*inch)
            img.hAlign = 'CENTER'
            elements.append(img)
            elements.append(Spacer(1, 0.2*inch))
        
        # Footer
        elements.append(Spacer(1, 0.5*inch))
        elements.append(Paragraph(
            "<i>End of Report</i>",
            self.styles['Normal']
        ))
        
        return elements


@super_admin_required
@api_view(['GET'])
def export_report_card_pdf(request, username):
    """Export student report card as PDF"""
    try:
        generator = ReportCardPDFGenerator(username)
        pdf_buffer = generator.generate()
        
        # Create HTTP response
        response = HttpResponse(pdf_buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="report-card-{username}.pdf"'
        
        return response
        
    except User.DoesNotExist:
        return HttpResponse({'error': 'Student not found'}, status=404)
    except Exception as e:
        return HttpResponse({'error': str(e)}, status=500)
