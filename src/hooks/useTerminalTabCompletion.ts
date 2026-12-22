import React, { useState, useMemo, useCallback, useRef } from 'react';
import { vfsEngine } from '../lib/vfs';
import { pluginManager } from '../lib/pluginManager';
import { soundEngine } from '../lib/audio';
import { VFSNode } from '../types';
import { commandFrequencyCache } from '../lib/commandFrequencyCache';

export const BUILTIN_SHELL_COMMANDS = [
  'man', 'help', 'clear', 'ai', 'ia22', 'ia22_logic', 'inter', 'z-ghost_treker-lte.code', 'z-ghost', 'ghost_treker', 'zcore', 'zcore_h202', 'h202', 'z-core_claude-f5.ai', 'claude-f5', 'f5.ai', 'z-puce', 'z-puce-api', 'zpuce',
  'split', 'vsplit', 'splitview', 'syncscroll', 'synclogs', 'sync',
  'bookmark', 'bm', 'bookmarks', 'record', 'macro', 'run',
  'plugin', 'plugins', 'calc', 'convert', 'base64', 'sha256', 'rot13', 'token', 'ascii', 'cowsay', 'box', 'weather',
  'requetes', 'commandes', 'list', 'upload', 'download', 'compile',
  'sysinfo', 'top', 'matrix', 'script', 'ls', 'tree', 'cat',
  'cd', 'mkdir', 'rm', 'write', 'pwd', 'history',
  'version', 'whoami', 'save', 'export', 'alias', 'unalias',
  'agents', 'benchmark', 'time', 'gdrive', 'drive',
  'sahbi', 'bein', 'tv', 'stream', 'vfs_bin.html', 'bin_html'
];

export interface TabSuggestionItem {
  id: string;
  text: string;
  displayLabel: string;
  type: 'file' | 'directory' | 'alias' | 'command' | 'subcommand' | 'history';
  detail?: string;
  score?: number;
}

export interface UseTerminalTabCompletionProps {
  inputVal: string;
  setInputVal: (val: string | ((prev: string) => string)) => void;
  currentDir: string;
  aliases: Record<string, string>;
  commandHistory?: string[];
  onTabCompleted?: (completedText: string, type: string) => void;
}

/**
 * Custom React hook listening for 'Tab' key presses in terminal input fields.
 * Provides auto-completion suggestions for files in the current directory,
 * available aliases, subcommands, and shell history.
 */
export function useTerminalTabCompletion({
  inputVal,
  setInputVal,
  currentDir,
  aliases = {},
  commandHistory = [],
  onTabCompleted,
}: UseTerminalTabCompletionProps) {
  const [tabIndex, setTabIndex] = useState<number>(-1);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(true);

  // 1. Files & Directories in Current VFS Directory
  const currentDirectoryFiles = useMemo<TabSuggestionItem[]>(() => {
    const items: TabSuggestionItem[] = [];
    const lsRes = vfsEngine.ls(currentDir);

    if (lsRes.success && lsRes.items) {
      lsRes.items.forEach((vItem: VFSNode) => {
        const isDir = vItem.type === 'dir';
        items.push({
          id: `file-${vItem.name}`,
          text: vItem.name + (isDir ? '/' : ''),
          displayLabel: vItem.name + (isDir ? '/' : ''),
          type: isDir ? 'directory' : 'file',
          detail: isDir ? 'Dossier VFS' : `Fichier VFS (${vItem.size ?? 0} o)`
        });
      });
    }

    return items;
  }, [currentDir]);

  // 2. Active Registered Aliases
  const aliasSuggestions = useMemo<TabSuggestionItem[]>(() => {
    return Object.entries(aliases).map(([aliasKey, aliasCmd]) => ({
      id: `alias-${aliasKey}`,
      text: aliasKey,
      displayLabel: aliasKey,
      type: 'alias' as const,
      detail: `Alias: '${aliasCmd}'`
    }));
  }, [aliases]);

  // 3. Contextual Suggestions filtered by user input
  const structuredSuggestions = useMemo<TabSuggestionItem[]>(() => {
    const trimmedInput = inputVal.trim();
    if (!trimmedInput) {
      // When input is empty, return top files in currentDir & top aliases
      return [
        ...currentDirectoryFiles.slice(0, 8),
        ...aliasSuggestions.slice(0, 8)
      ];
    }

    const lowerInput = trimmedInput.toLowerCase();
    const parts = inputVal.split(' ');
    const lastWord = parts[parts.length - 1].toLowerCase();
    const baseCommand = parts.slice(0, -1).join(' ');

    const results: TabSuggestionItem[] = [];
    const seenTexts = new Set<string>();

    // A. Check Files in Current Directory matching last word or argument
    currentDirectoryFiles.forEach((fItem) => {
      const fNameLower = fItem.displayLabel.toLowerCase();
      if (fNameLower.includes(lastWord) || fNameLower.startsWith(lastWord)) {
        const completedString = baseCommand
          ? `${baseCommand} ${fItem.text}`
          : fItem.text;

        if (!seenTexts.has(completedString)) {
          seenTexts.add(completedString);
          results.push({
            ...fItem,
            id: `vfs-arg-${fItem.displayLabel}`,
            text: completedString,
            score: fNameLower.startsWith(lastWord) ? 300 : 150
          });
        }
      }
    });

    // B. Check Aliases matching input prefix or first command
    const firstWord = parts[0].toLowerCase();
    aliasSuggestions.forEach((aItem) => {
      const aNameLower = aItem.displayLabel.toLowerCase();
      if (aNameLower.includes(firstWord) || aNameLower.startsWith(lowerInput)) {
        if (!seenTexts.has(aItem.text)) {
          seenTexts.add(aItem.text);
          results.push({
            ...aItem,
            score: aNameLower.startsWith(firstWord) ? 280 : 140
          });
        }
      }
    });

    // C. Built-in Commands matching input
    BUILTIN_SHELL_COMMANDS.forEach((cmd) => {
      const cmdLower = cmd.toLowerCase();
      if (cmdLower.includes(lowerInput) || cmdLower.startsWith(lowerInput)) {
        if (!seenTexts.has(cmd)) {
          seenTexts.add(cmd);
          results.push({
            id: `cmd-${cmd}`,
            text: cmd,
            displayLabel: cmd,
            type: 'command',
            detail: 'Commande système CLI',
            score: cmdLower.startsWith(lowerInput) ? 220 : 100
          });
        }
      }
    });

    // C.2 Dynamic Plugin Commands
    try {
      pluginManager.getAllCommands().forEach((pCmd) => {
        const pLower = pCmd.name.toLowerCase();
        if (pLower.includes(lowerInput) || pLower.startsWith(lowerInput)) {
          if (!seenTexts.has(pCmd.name)) {
            seenTexts.add(pCmd.name);
            results.push({
              id: `plugin-cmd-${pCmd.name}`,
              text: pCmd.name,
              displayLabel: pCmd.name,
              type: 'command',
              detail: `Plugin [${pCmd.pluginName}] : ${pCmd.description}`,
              score: pLower.startsWith(lowerInput) ? 240 : 120
            });
          }
        }
      });
    } catch (e) {
      // safe fallback
    }

    // D. Command History Matches
    commandHistory.slice().reverse().forEach((hCmd, idx) => {
      const trimmed = hCmd.trim();
      if (trimmed && trimmed.toLowerCase().includes(lowerInput)) {
        if (!seenTexts.has(trimmed)) {
          seenTexts.add(trimmed);
          results.push({
            id: `hist-${idx}`,
            text: trimmed,
            displayLabel: trimmed,
            type: 'history',
            detail: 'Historique de session',
            score: 90
          });
        }
      }
    });

    // Sort by score descending
    results.sort((a, b) => (b.score || 0) - (a.score || 0));

    return results;
  }, [inputVal, currentDirectoryFiles, aliasSuggestions, commandHistory]);

  // Backward compatibility simple string array
  const suggestions = useMemo(() => {
    return structuredSuggestions.map((item) => item.text);
  }, [structuredSuggestions]);

  // Ghost text preview overlay calculation
  const ghostSuggestion = useMemo(() => {
    if (!inputVal || suggestions.length === 0) return '';
    const topMatch = suggestions[0];
    if (topMatch.toLowerCase().startsWith(inputVal.toLowerCase())) {
      return topMatch.slice(inputVal.length);
    }
    return '';
  }, [inputVal, suggestions]);

  // Active Tab Cycling State
  const tabCycleRef = useRef<{
    candidates: TabSuggestionItem[];
    basePrefix: string;
    textAfter: string;
    index: number;
    initialInput: string;
  } | null>(null);

  // Function to apply a selected completion item
  const applySuggestion = useCallback((suggestionText: string) => {
    // Add trailing space if it's not a directory ending with '/'
    const formattedText = suggestionText.endsWith('/') ? suggestionText : `${suggestionText} `;
    setInputVal(formattedText);
    setShowSuggestions(false);
    setTabIndex(-1);
    tabCycleRef.current = null;

    if (onTabCompleted) {
      onTabCompleted(formattedText, 'tab-completion');
    }
  }, [setInputVal, onTabCompleted]);

  // Specialized Tab Key Press Event Handler
  const handleTabPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Tab') return false;

    e.preventDefault();
    setShowSuggestions(true);

    // 1. If actively cycling through Tab suggestions, advance to next match
    if (tabCycleRef.current && tabCycleRef.current.candidates.length > 0) {
      const { candidates, basePrefix, textAfter, index } = tabCycleRef.current;
      const nextIndex = (index + 1) % candidates.length;
      const chosen = candidates[nextIndex];
      const completion = chosen.displayLabel + (chosen.type === 'directory' ? '' : ' ');
      const newVal = `${basePrefix}${completion}${textAfter}`;
      setInputVal(newVal);
      tabCycleRef.current.index = nextIndex;
      setTabIndex(nextIndex);
      soundEngine.playKeyClick();
      return true;
    }

    // 2. Extract token at cursor position
    const inputEl = e.currentTarget;
    const cursorPos = inputEl.selectionStart ?? inputVal.length;
    const textBeforeCursor = inputVal.slice(0, cursorPos);
    const textAfterCursor = inputVal.slice(cursorPos);

    const lastSpaceIdx = textBeforeCursor.lastIndexOf(' ');
    const basePrefix = lastSpaceIdx !== -1 ? textBeforeCursor.slice(0, lastSpaceIdx + 1) : '';
    const currentToken = lastSpaceIdx !== -1 ? textBeforeCursor.slice(lastSpaceIdx + 1) : textBeforeCursor;

    // 3. Find files in currentDirectoryFiles matching currentToken
    const lowerToken = currentToken.toLowerCase();
    const matchingFiles = currentDirectoryFiles.filter((f) => {
      const nameLower = f.displayLabel.toLowerCase();
      return !lowerToken || nameLower.startsWith(lowerToken) || nameLower.includes(lowerToken);
    });

    if (matchingFiles.length > 0) {
      if (matchingFiles.length === 1) {
        // Unique match: complete directly
        const singleMatch = matchingFiles[0];
        const completion = singleMatch.displayLabel + (singleMatch.type === 'directory' ? '' : ' ');
        const newVal = `${basePrefix}${completion}${textAfterCursor}`;
        setInputVal(newVal);
        setShowSuggestions(false);
        setTabIndex(-1);
        tabCycleRef.current = null;
        soundEngine.playSuccess();
        return true;
      }

      // Multiple matches: calculate common prefix
      const labels = matchingFiles.map((item) => item.displayLabel);
      let commonPrefix = labels[0];
      for (let i = 1; i < labels.length; i++) {
        while (!labels[i].toLowerCase().startsWith(commonPrefix.toLowerCase()) && commonPrefix.length > 0) {
          commonPrefix = commonPrefix.slice(0, -1);
        }
      }

      let currentActiveInput = inputVal;
      if (commonPrefix.length > currentToken.length) {
        currentActiveInput = `${basePrefix}${commonPrefix}${textAfterCursor}`;
        setInputVal(currentActiveInput);
      }

      // Initialize cycling
      tabCycleRef.current = {
        candidates: matchingFiles,
        basePrefix,
        textAfter: textAfterCursor,
        index: 0,
        initialInput: currentActiveInput
      };
      setTabIndex(0);
      soundEngine.playKeyClick();
      return true;
    }

    // Fallback to structured suggestions
    if (structuredSuggestions.length > 0) {
      if (structuredSuggestions.length === 1) {
        applySuggestion(structuredSuggestions[0].text);
        soundEngine.playSuccess();
      } else {
        const nextIdx = tabIndex < 0 ? 0 : (tabIndex + 1) % structuredSuggestions.length;
        setTabIndex(nextIdx);
        const targetItem = structuredSuggestions[nextIdx];
        if (targetItem) {
          applySuggestion(targetItem.text);
          soundEngine.playKeyClick();
        }
      }
    } else {
      soundEngine.playBeep();
    }

    return true;
  }, [structuredSuggestions, tabIndex, applySuggestion, currentDirectoryFiles, inputVal]);

  // Comprehensive Keyboard Event Handler (handles ArrowUp, ArrowDown, Tab, Escape, Enter, ArrowRight)
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      handleTabPress(e);
      return;
    }

    // Any non-tab resets tab cycling
    tabCycleRef.current = null;

    if (e.key === 'Escape') {
      setShowSuggestions(false);
      setTabIndex(-1);
      return;
    }

    if (e.key === 'Enter') {
      if (tabIndex >= 0 && tabIndex < structuredSuggestions.length) {
        e.preventDefault();
        applySuggestion(structuredSuggestions[tabIndex].text);
      } else {
        setShowSuggestions(false);
        setTabIndex(-1);
      }
      return;
    }

    if (structuredSuggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setShowSuggestions(true);
      setTabIndex((prev) => (prev + 1) % structuredSuggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setShowSuggestions(true);
      setTabIndex((prev) => (prev <= 0 ? structuredSuggestions.length - 1 : prev - 1));
    } else if (e.key === 'ArrowRight') {
      const inputEl = e.currentTarget;
      if (inputEl.selectionStart === inputVal.length && ghostSuggestion) {
        e.preventDefault();
        applySuggestion(suggestions[0]);
      }
    } else {
      setShowSuggestions(true);
    }
  }, [handleTabPress, structuredSuggestions, tabIndex, inputVal, ghostSuggestion, suggestions, applySuggestion]);

  return {
    suggestions,
    structuredSuggestions,
    ghostSuggestion,
    showSuggestions,
    setShowSuggestions,
    tabIndex,
    setTabIndex,
    applySuggestion,
    handleTabPress,
    handleKeyDown,
    currentDirectoryFiles,
    aliasSuggestions
  };
}
