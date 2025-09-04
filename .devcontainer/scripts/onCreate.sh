# /bin/sh

SNIPPET="export PROMPT_COMMAND='history -a' && export HISTFILE=/commandhistory/.bash_history" \
  && mkdir /commandhistory \
  && touch /commandhistory/.bash_history \
  && chown -R vscode /commandhistory

mkdir -p /home/vscode/.claude
mkdir -p /home/vscode/.local/bin

# Copy CLAUDE.md to Claude config directory
cp .devcontainer/ROOT_CLAUDE.md /home/vscode/.claude/CLAUDE.md

sudo chown -R vscode:vscode /home/vscode/.claude
sudo chown -R vscode:vscode /home/vscode/.cache

# Fix vibe-kanban directory ownership
mkdir -p /home/vscode/.local/share/vibe-kanban
sudo chown -R vscode:vscode /home/vscode/.local/share/vibe-kanban

#######
# Config ZSH
#######
# powerline fonts for zsh theme
git clone https://github.com/powerline/fonts.git
cd fonts
./install.sh
cd .. && rm -rf fonts

# oh-my-zsh plugins
zsh -c 'git clone --depth=1 https://github.com/romkatv/powerlevel10k.git ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/themes/powerlevel10k'
cp .devcontainer/dotfiles/.zshrc ~
cp .devcontainer/dotfiles/.p10k.zsh ~


npm install -g @google/gemini-cli @anthropic-ai/claude-code