# 📅 **Daily Project Tracking Prompt**
**Created:** October 16, 2025 09:00 AM  
**Version:** 1.0 - Daily Documentation System  
**Purpose:** Consistent daily progress tracking and documentation

---

## 🤖 **Automation Implementation** ⭐ **NEW FEATURE**

### **Option 1: Interactive Shell Script** (Recommended)
```bash
# Run interactive daily tracking
npm run daily
# OR
bash scripts/daily-track.sh
```

### **Option 2: Python Interactive Script**
```bash
# Run Python version with enhanced features
npm run daily:py
# OR
python3 scripts/daily_track.py
```

### **Option 3: VS Code Tasks** (GUI Integration)
1. Open Command Palette (`Cmd+Shift+P`)
2. Type "Tasks: Run Task"
3. Select from available options:
   - **Daily Tracking - Interactive**: Full guided experience
   - **Daily Tracking - Python**: Python version with error handling
   - **Daily Tracking - Quick**: Instant template creation
   - **View Latest Daily Summary**: Open most recent summary
   - **Weekly Summary Generator**: Create weekly rollup

### **Option 4: Quick Template Generation**
```bash
# Create quick template to fill manually
npm run daily:quick
```

### **Option 5: Weekly Automation**
```bash
# Generate weekly summary template
npm run weekly
```

## 🎯 **Automation Features**

### **🔍 Smart Detection:**
- ✅ **Git Integration**: Automatically detects file changes
- ✅ **Compilation Check**: Tests build status automatically
- ✅ **Day Counter**: Tracks development day numbers
- ✅ **Template Generation**: Creates consistent file structure

### **📋 Interactive Prompting:**
- ✅ **Session Details**: Duration, type, focus areas
- ✅ **Accomplishments**: Guided input with checkboxes
- ✅ **Technical Changes**: File paths and descriptions
- ✅ **Priority Planning**: Next session objectives
- ✅ **Blocker Tracking**: Issue identification

### **🔧 Optional Actions:**
- ✅ **VS Code Integration**: Auto-open created files
- ✅ **Git Commits**: Automatic commit of summaries
- ✅ **Error Handling**: Graceful failure management
- ✅ **Cross-Platform**: Works on macOS, Linux, Windows

## 🚀 **Daily Tracking System Features:**

Copy and paste this prompt to GitHub Copilot every day you work on the project:

```markdown
🔍 **DAILY PROJECT SUMMARY REQUEST**

Please analyze today's work session and create comprehensive documentation with the following structure:

## 📋 **Required Analysis:**

1. **Session Overview:**
   - Date: [Current Date]
   - Duration: [Work session time]
   - Primary objectives accomplished
   - Key challenges faced and resolved

2. **Technical Changes:**
   - Files modified/created today
   - Code changes and implementations
   - Database updates or schema changes
   - New features or components added

3. **Progress Metrics:**
   - Compilation status (errors/warnings)
   - Functionality tests passed
   - Performance improvements
   - User experience enhancements

4. **Problem Resolution:**
   - Issues encountered today
   - Solutions implemented
   - Workarounds applied
   - Technical decisions made

5. **Learning Outcomes:**
   - New technologies explored
   - Best practices discovered
   - Architecture insights gained
   - Optimization techniques learned

6. **Next Session Planning:**
   - Immediate priorities for next session
   - Blocked items requiring attention
   - Recommended next steps
   - Risk areas to monitor

## 📁 **Documentation Requirements:**

Create a timestamped summary file in `/docs/daily-summaries/` with filename format:
`daily-summary-YYYY-MM-DD-HHMM.md`

Include:
- ✅ Complete technical achievements
- ✅ Code quality metrics
- ✅ Performance benchmarks
- ✅ Security considerations
- ✅ User experience improvements
- ✅ Project timeline updates

## 🎯 **Success Metrics:**

Validate that today's work maintains:
- Zero compilation errors
- Functional feature completeness
- Professional code quality
- Security best practices
- Performance standards
- Documentation completeness

## 📊 **Project Context:**

This is day [X] of the [PROJECT_NAME] development using:
- Next.js 13+ with TypeScript
- SQLite/PostgreSQL database
- NextAuth.js authentication
- Tailwind CSS styling
- Full-stack development approach

Please provide actionable insights and maintain consistency with previous daily summaries.
```

---

## 🔄 **Daily Workflow Instructions**

### **Step 1: Start of Day**
```markdown
Good morning! Let's begin today's [PROJECT_NAME] development session.

Before we start coding:
1. Please review yesterday's progress from the latest daily summary
2. Confirm today's primary objectives
3. Check for any blocking issues from previous session
4. Validate current system status (compilation, database, authentication)

Today's planned focus: [YOUR_OBJECTIVES_HERE]
```

### **Step 2: During Development**
```markdown
[Use this prompt when you need progress check during the day]

Mid-session progress check:
1. Current task status and completion percentage
2. Any new issues or challenges encountered
3. Technical decisions made so far today
4. Recommendation for remaining session time
```

### **Step 3: End of Day**
```markdown
[Use the main Daily Project Summary Request prompt above]
```

---

## 📁 **File Organization System**

### **Daily Summaries Structure:**
```
/docs/
├── daily-summaries/
│   ├── daily-summary-2025-10-16-0900.md
│   ├── daily-summary-2025-10-17-0900.md
│   ├── daily-summary-2025-10-18-0900.md
│   └── [continue pattern...]
├── development-history/
│   ├── development-summary-2025-10-16-0900.md
│   └── master-prompt-template-2025-10-16-0900.md
├── weekly-reports/
│   ├── week-42-2025-summary.md
│   └── [weekly rollups...]
└── project-milestones/
    ├── phase-1-completion.md
    ├── phase-2-completion.md
    └── [major milestones...]
```

### **Naming Conventions:**
- **Daily:** `daily-summary-YYYY-MM-DD-HHMM.md`
- **Weekly:** `week-XX-YYYY-summary.md`
- **Milestones:** `phase-X-completion.md`
- **Special:** `[event-name]-YYYY-MM-DD.md`

---

## 📊 **Weekly Summary Prompt**

Use this prompt every Friday to create weekly rollups:

```markdown
📅 **WEEKLY PROJECT SUMMARY REQUEST**

Please analyze this week's daily summaries and create a comprehensive weekly report:

## 📋 **Week Analysis:**
- Week of: [Date Range]
- Total development days: [X]
- Major accomplishments this week
- Key challenges overcome
- Technical milestones reached

## 📈 **Progress Metrics:**
- Features completed vs planned
- Code quality improvements
- Performance optimizations
- Security enhancements
- User experience updates

## 🎯 **Weekly Objectives Review:**
- Planned objectives vs achieved
- Unexpected discoveries or changes
- Technical debt addressed
- Architecture improvements

## 📅 **Next Week Planning:**
- Priority objectives for next week
- Known blockers to address
- Resource requirements
- Risk mitigation plans

Create weekly summary file: `/docs/weekly-reports/week-[XX]-2025-summary.md`
```

---

## 🔧 **Customization Variables**

Replace these variables in your daily prompts:

```markdown
[PROJECT_NAME] = "Boat Booking Service" | "Your Project Name"
[CURRENT_DATE] = Use actual date in YYYY-MM-DD format
[WORK_SESSION_TIME] = Actual hours worked (e.g., "3 hours", "Full day")
[YOUR_OBJECTIVES_HERE] = Specific goals for today's session
[X] = Day number in development cycle
```

---

## 🎯 **Sample Daily Summary Template**

Here's what your daily summary should look like:

```markdown
# 📅 Daily Summary - [Date]
**Project:** [Project Name]  
**Session:** Day [X] - [Duration]  
**Focus:** [Primary objectives]

## ✅ **Accomplishments**
- [ ] Objective 1: [Status]
- [ ] Objective 2: [Status]
- [ ] Objective 3: [Status]

## 🔧 **Technical Changes**
### Files Modified:
- `path/to/file1.tsx` - [Description]
- `path/to/file2.ts` - [Description]

### New Features:
- Feature A: [Implementation details]
- Feature B: [Implementation details]

### Bug Fixes:
- Issue #1: [Resolution]
- Issue #2: [Resolution]

## 📊 **Quality Metrics**
- ✅ Compilation: Clean (0 errors)
- ✅ TypeScript: Strict compliance
- ✅ Testing: All functions validated
- ✅ Performance: [Metrics]

## 🎯 **Next Session**
**Priority 1:** [Next important task]
**Priority 2:** [Secondary task]
**Priority 3:** [Optional task]

**Blockers:** [Any blocking issues]
**Notes:** [Important reminders]
```

---

## 🚀 **Quick Start Guide**

### **Day 1 Setup:**
1. Copy the daily tracking prompt
2. Create `/docs/daily-summaries/` folder
3. Run your first daily summary
4. Establish your daily workflow

### **Daily Routine:**
1. **Morning:** Review yesterday's summary
2. **Start:** Set today's objectives
3. **Work:** Focus on development tasks
4. **End:** Run daily summary prompt
5. **Document:** Save timestamped summary

### **Weekly Routine:**
1. **Friday:** Run weekly summary prompt
2. **Review:** Analyze week's progress
3. **Plan:** Set next week's objectives
4. **Archive:** Organize documentation

---

## 💡 **Pro Tips for Daily Tracking**

### **Consistency Tips:**
1. **Same Time Daily:** Run summaries at consistent times
2. **Detailed Objectives:** Be specific about daily goals
3. **Honest Assessment:** Document both successes and challenges
4. **Future Planning:** Always include next steps
5. **Metric Tracking:** Maintain consistent quality metrics

### **Documentation Best Practices:**
1. **Use Templates:** Consistent structure aids analysis
2. **Include Context:** Reference previous summaries
3. **Track Metrics:** Quantify progress where possible
4. **Note Decisions:** Document technical choices and reasoning
5. **Plan Ahead:** Always include forward-looking insights

### **Quality Maintenance:**
1. **Review Regularly:** Check previous summaries for patterns
2. **Update Templates:** Improve based on experience
3. **Cross-Reference:** Link related summaries and milestones
4. **Backup Documentation:** Ensure summaries are preserved
5. **Share Insights:** Use summaries for team communication

---

## 🔍 **Troubleshooting Daily Tracking**

### **Common Issues:**

**"Forgot to track progress"**
- Solution: Set daily reminders
- Backup: Quick retrospective summary

**"Too much detail to capture"**
- Solution: Focus on key changes only
- Use bullet points for efficiency

**"Inconsistent documentation"**
- Solution: Use template strictly
- Review previous summaries for format

**"Missing technical context"**
- Solution: Include file paths and specific changes
- Reference commit messages or change logs

---

## 📈 **Long-term Benefits**

### **Project Management:**
- Clear progress tracking
- Informed decision making
- Risk identification
- Resource planning

### **Knowledge Management:**
- Learning documentation
- Best practices capture
- Problem-solution patterns
- Technical evolution tracking

### **Team Communication:**
- Progress transparency
- Challenge visibility
- Success celebration
- Knowledge sharing

### **Personal Development:**
- Skill progression tracking
- Productivity analysis
- Learning pattern recognition
- Professional growth documentation

---

**🎯 This daily tracking system will help you maintain consistent progress documentation, identify patterns in your development workflow, and create valuable project history for future reference and team collaboration.**

---

*Template created: October 16, 2025 09:00 AM*  
*Purpose: Daily project tracking and documentation*  
*Usage: Copy prompts for daily, weekly, and milestone documentation*  
*Benefits: Consistent progress tracking, knowledge management, team communication*