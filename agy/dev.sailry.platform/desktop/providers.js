import {observeVisibility} from './visibility.js';
import {publishContributions, runProgram} from 'sailry/sdk';
import {readProviderContexts, nextProviderContexts} from 'sailry/ui';
import {decodeUsage} from './usage.js';

export default class Providers {
  constructor(cx) {
    this.entries = new Map();
    this.measurement = null;
    this.refreshAt = 0;
    this.pending = false;
    observeVisibility(this, cx);
    this.accept(readProviderContexts(), cx);
    cx.spawn(async cx => {
      try {
        while (true) this.accept(await nextProviderContexts(this.state.cursor), cx);
      } catch (_) { /* Closing the page releases its context observation. */ }
    });
  }

  accept(state, cx) {
    const next = new Map();
    if (state.connected) {
      for (const provider of state.providers) {
        next.set(JSON.stringify(provider.scope), provider);
      }
    }
    this.entries = next;
    this.state = state;
    this.publish();
    this.wake();
  }

  publish() {
    const list = [];
    for (const provider of this.entries.values()) {
      list.push({
        id: 'provider_usage',
        scope: provider.scope,
        visible: this.measurement?.value != null,
        ...(this.measurement ?? {value: null, details: []}),
      });
    }
    if (list.length) publishContributions(list);
  }

  refresh(cx) {
    if (!this.visible || !this.state?.connected || !this.entries.size) return;
    if (this.pending || Date.now() < this.refreshAt) return;
    this.pending = true;
    cx.spawn(async cx => {
      try {
        const response = await runProgram('usage');
        this.measurement = decodeUsage(response);
        this.refreshAt = Date.now() + 120000;
      } catch (_) {
        this.measurement = null;
        this.refreshAt = Date.now() + 60000;
      } finally {
        this.pending = false;
        this.publish();
        cx.notify();
      }
    });
  }
}
