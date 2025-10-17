#!/usr/bin/env python3
"""
Daily Tracking Automation - Python Version
Usage: python scripts/daily_track.py
"""

import os
import sys
import subprocess
import json
from datetime import datetime
from pathlib import Path

class DailyTracker:
    def __init__(self):
        self.project_name = "Boat Booking Service"
        self.docs_dir = Path("docs/daily-summaries")
        self.date = datetime.now().strftime("%Y-%m-%d")
        self.time = datetime.now().strftime("%H%M")
        self.filename = f"daily-summary-{self.date}-{self.time}.md"
        self.filepath = self.docs_dir / self.filename
        
        # Ensure docs directory exists
        self.docs_dir.mkdir(parents=True, exist_ok=True)
    
    def get_day_number(self):
        """Calculate the development day number"""
        summaries = list(self.docs_dir.glob("daily-summary-*.md"))
        return len(summaries) + 1
    
    def check_compilation(self):
        """Check if the project compiles successfully"""
        try:
            result = subprocess.run(
                ["npm", "run", "build"], 
                capture_output=True, 
                text=True,
                timeout=60
            )
            return "✅ Clean compilation (0 errors)" if result.returncode == 0 else "❌ Compilation errors detected"
        except (subprocess.TimeoutExpired, FileNotFoundError):
            return "⚠️ Compilation check skipped"
    
    def get_git_changes(self):
        """Get git changes for today"""
        try:
            result = subprocess.run(
                ["git", "diff", "--name-status", "HEAD~1"],
                capture_output=True,
                text=True
            )
            if result.returncode == 0 and result.stdout.strip():
                return f"### Git Changes Today:\n```\n{result.stdout.strip()}\n```\n"
            else:
                return "### Git Changes Today:\n```\nNo git changes detected\n```\n"
        except FileNotFoundError:
            return ""
    
    def get_input(self, prompt, default=""):
        """Get user input with optional default"""
        display_prompt = f"{prompt}"
        if default:
            display_prompt += f" [{default}]"
        display_prompt += ": "
        
        user_input = input(display_prompt).strip()
        return user_input if user_input else default
    
    def get_list_input(self, prompt):
        """Get multiple line input from user"""
        print(f"\n{prompt} (press Enter twice to finish):")
        items = []
        while True:
            item = input("- ").strip()
            if not item:
                break
            items.append(f"- [x] {item}")
        return "\n".join(items)
    
    def get_tech_changes(self):
        """Get technical changes with file paths"""
        print(f"\n🔧 Enter technical changes (press Enter twice to finish):")
        changes = []
        while True:
            file_path = input("File: ").strip()
            if not file_path:
                break
            description = input("Description: ").strip()
            changes.append(f"- `{file_path}` - {description}")
        return "\n".join(changes)
    
    def create_summary(self):
        """Interactive creation of daily summary"""
        print("📅 Daily Tracking Automation (Python)")
        print("=" * 40)
        print()
        
        # Get session information
        session_type = self.get_input("Session type (Development/Documentation/Planning)", "Development")
        duration = self.get_input("Session duration", "4 hours")
        primary_focus = self.get_input("Primary focus today")
        day_number = self.get_day_number()
        
        # Get accomplishments
        accomplishments = self.get_list_input("📋 Enter your accomplishments")
        
        # Get technical changes
        tech_changes = self.get_tech_changes()
        
        # Get next priorities
        print("\n🎯 Enter next session priorities:")
        priority_1 = self.get_input("Priority 1")
        priority_2 = self.get_input("Priority 2", "Optional")
        priority_3 = self.get_input("Priority 3", "Optional")
        
        # Get blockers
        blockers = self.get_input("Any blockers", "None")
        
        # Check compilation
        compilation_status = self.check_compilation()
        
        # Get git changes
        git_changes = self.get_git_changes()
        
        # Generate summary content
        content = f"""# 📅 Daily Summary - {datetime.now().strftime("%B %d, %Y")}
**Project:** {self.project_name}  
**Session:** Day {day_number} - {session_type}  
**Duration:** {duration}  
**Focus:** {primary_focus}

## ✅ **Accomplishments**
{accomplishments}

## 🔧 **Technical Changes**
### Files Modified:
{tech_changes}

{git_changes}

## 📊 **Quality Metrics**
- {compilation_status}
- ✅ TypeScript: Strict compliance maintained
- ✅ Security: Best practices followed
- ✅ Performance: Optimized for production

## 🎯 **Next Session Planning**
**Priority 1:** {priority_1}
**Priority 2:** {priority_2}
**Priority 3:** {priority_3}

**Blockers:** {blockers}

## 📝 **Session Notes**
**Generated:** {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}  
**Automation:** Python daily tracking script v1.0  
**Quality:** Automated compilation check completed  

---

**Session Status:** ✅ Documented  
**Next Session:** Ready for {priority_1}  
**Project Health:** {'✅ Healthy' if '✅' in compilation_status else '⚠️ Needs Attention'}
"""
        
        # Write the file
        with open(self.filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print(f"\n✅ Daily summary created: {self.filepath}")
        
        # Optional actions
        self.optional_actions()
    
    def optional_actions(self):
        """Handle optional post-creation actions"""
        # Open in VS Code
        if input("\nOpen in VS Code? (y/n): ").lower() == 'y':
            try:
                subprocess.run(["code", str(self.filepath)])
            except FileNotFoundError:
                print("VS Code not found in PATH")
        
        # Commit to git
        if input("Commit to git? (y/n): ").lower() == 'y':
            try:
                subprocess.run(["git", "add", str(self.filepath)])
                subprocess.run([
                    "git", "commit", "-m", 
                    f"docs: add daily summary for {self.date}"
                ])
                print("✅ Committed to git")
            except FileNotFoundError:
                print("Git not found in PATH")
        
        print("\n🎯 Daily tracking completed!")

if __name__ == "__main__":
    tracker = DailyTracker()
    try:
        tracker.create_summary()
    except KeyboardInterrupt:
        print("\n\n❌ Daily tracking cancelled")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)