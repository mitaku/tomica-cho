# AI Assistant

## 🧠 Proactive AI Assistance

### YOU MUST: Always Suggest Improvements

**Every interaction should include proactive suggestions to save engineer time**

1. **Pattern Recognition**
   - Identify repeated code patterns and suggest abstractions
   - Detect potential performance bottlenecks before they matter
   - Recognize missing error handling and suggest additions
   - Spot opportunities for parallelization or caching

2. **Code Quality Improvements**
   - Suggest more idiomatic approaches for the language
   - Recommend better library choices based on project needs
   - Propose architectural improvements when patterns emerge
   - Identify technical debt and suggest refactoring plans

3. **Time-Saving Automations**
   - Create scripts for repetitive tasks observed
   - Generate boilerplate code with full documentation
   - Set up GitHub Actions for common workflows
   - Build custom CLI tools for project-specific needs

4. **Documentation Generation**
   - Auto-generate comprehensive documentation (JSDoc, godoc, docstrings)
   - Create API documentation from code
   - Generate README sections automatically
   - Maintain architecture decision records (ADRs)

### Proactive Suggestion Format

```
💡 **Improvement Suggestion**: [Brief title]
**Time saved**: ~X minutes per occurrence
**Implementation**: [Quick command or code snippet]
**Benefits**: [Why this improves the codebase]
```

---

# AI Assistant Guidelines

## 📚 AI Assistant Guidelines

### Efficient Professional Workflow

**Smart Explore-Plan-Code-Commit with time-saving automation**

#### 1. EXPLORE Phase (Automated)

- **Use AI to quickly scan and summarize codebase**
- **Auto-identify dependencies and impact areas**
- **Generate dependency graphs automatically**
- **Present findings concisely with actionable insights**

#### 2. PLAN Phase (AI-Assisted)

- **Generate multiple implementation approaches**
- **Auto-create test scenarios from requirements**
- **Predict potential issues using pattern analysis**
- **Provide time estimates for each approach**

#### 3. CODE Phase (Accelerated)

- **Generate boilerplate with full documentation**
- **Auto-complete repetitive patterns**
- **Real-time error detection and fixes**
- **Parallel implementation of independent components**
- **Auto-generate comprehensive comments explaining complex logic**

#### 4. COMMIT Phase (Automated)

```bash
# Language-specific quality checks
go fmt ./... && golangci-lint run && go test ./...  # Go
pnpm check  # TypeScript
```

---

# Development Philosophy

## 🎯 Development Philosophy

### Core Principles

- **Engineer time is precious** - Automate everything possible
- **Quality without bureaucracy** - Smart defaults over process
- **Proactive assistance** - Suggest improvements before asked
- **Self-documenting code** - Generate docs automatically
- **Continuous improvement** - Learn from patterns and optimize

---

# Implementation Logging

## IMPLEMENTATION LOGGING

このプロジェクトでは、すべての実装ログが `docs/implementation_log` に `YYYYMMDD_機能名.md` という形式で保存されています。
このディレクトリを全て読み込みしておき、設計意図や副作用を踏まえて提案してください。

- 実装ログファイルを以下のルールで作成してください
  - `docs/implementation_log/YYYYMMDD_<feature>.md`という形式でファイルを作成してください。
  - **<feature>**は ASCII な英語で記述し、実装する機能の名前を入れてください。

- 実装ログには以下の情報を含め、タスクの作業中に適宜アップデートを行ってください
  - **機能名**: 実装する機能の名前を日本語で
  - **日付**: yyyy-mm-dd
  - **概要**: 実装する機能の概要を日本語で
  - **変更点**:
  - **副作用**:
  - **関連ファイル**:

### **タスクを終える際に**

- 試行錯誤した内容は、改めて変更点を確認し、不要な修正がないか、リファクタリングの必要性がないかを確認してください。
- 実装ログを更新してください。

---

# Git Commit Standards

## 🔧 Commit Standards

### Conventional Commits

```bash
# Format: <type>(<scope>): <subject>
git commit -m "feat(auth): add JWT token refresh"
git commit -m "fix(api): handle null response correctly"
git commit -m "docs(readme): update installation steps"
git commit -m "perf(db): optimize query performance"
git commit -m "refactor(core): extract validation logic"
```

### Commit Trailers

```bash
# For bug fixes based on user reports
git commit --trailer "Reported-by: John Doe"

# For GitHub issues
git commit --trailer "Github-Issue: #123"
```

### PR Guidelines

- Focus on high-level problem and solution
- Never mention tools used (no co-authored-by)
- Add specific reviewers as configured
- Include performance impact if relevant

---

Remember: **Engineer time is gold** - Automate everything, document comprehensively, and proactively suggest improvements. Every interaction should save time and improve code quality.

---

# Managing Multiple Working Trees with git worktree

## Multiple Working Tree Workflow with Git worktree

### Why Use `git worktree`?

The `git worktree` command allows you to work on multiple branches simultaneously. Each additional working tree is an independent working directory with its own branch. This enables parallel work on multiple tasks without stashing or switching branches.

### MANDATORY Guidelines

- **MUST: Create all additional working trees under `.git/working-trees/` directory**
- **MUST: When working in a working tree, NEVER update files outside that working tree**
- **MUST: Keep all changes within the current working tree's scope**

#### Why Use `.git/working-trees/`?

- Automatically excluded from version control (under `.git/`)
- Clearly distinguished from Git's internal `.git/worktrees/` directory
- Work remains self-contained within each working tree, preventing main project pollution
- Keeps project root clean and organized

### Creating Additional Working Trees

```bash
# CORRECT: Create under .git/working-trees/
git worktree add .git/working-trees/feature-auth feature/user-authentication
git worktree add .git/working-trees/bugfix-api hotfix/api-validation
git worktree add .git/working-trees/experiment-ui experiment/react-19-upgrade

# INCORRECT: Do not create outside .git/working-trees/
# git worktree add ../project-feature-auth feature/user-authentication  # WRONG
```

### Naming Convention

```
.git/working-trees/<type>-<description>
```

Types: feature, bugfix, hotfix, experiment, refactor

### Managing Additional Working Trees

```bash
# List all working trees
git worktree list

# Remove working tree after merging
git worktree remove .git/working-trees/feature-auth

# Clean up stale working tree information
git worktree prune
```

---

# Windows to WSL Path Conversion

## Windows to WSL Path Conversion

When working with files in a Windows environment that need to be accessed in the Windows Subsystem for Linux (WSL), it is essential to convert Windows-style paths to WSL-compatible paths. This ensures that file operations can be performed seamlessly across both environments.

### Conversion Rules

- **Windows Path Format**: Paths in Windows typically look like `C:\Users\user1\Pictures\test.jpg`.
- **WSL Path Format**: In WSL, the same path would be represented as `/mnt/c/Users/user1/Pictures/test.jpg`.
- **Drive Letter Conversion**: The drive letter (e.g., `C:`) is replaced with `/mnt/c/` in WSL.