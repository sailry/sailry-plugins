import {observeVisibility} from './visibility.js';
import Providers from './providers.js';
import {View, div} from 'gpui-kit';
import {context} from 'sailry';
import {publishContributions, runProgram} from 'sailry/sdk';
import {readModelContext, nextModelContext} from 'sailry/ui';
import {decodeUsage} from './usage.js';

function identity(state) {
  const provider = state?.connected ? state.provider : null;
  return provider ? JSON.stringify([provider.id, provider.revision, provider.preset]) : null;
}

export default class Footer extends View {
  init(_props, cx) {
    if (JSON.parse(context()).surface === 'provider') {
      this.providers = new Providers(cx);
      return;
    }
    this.state = readModelContext();
    this.key = identity(this.state);
    this.measurement = null;
    this.pending = null;
    this.refreshAt = 0;
    observeVisibility(this, cx);
    this.publish();
    this.wake();
    cx.spawn(async cx => {
      try {
        while (true) this.accept(await nextModelContext(this.state.cursor), cx);
      } catch (_) { /* The captured footer owns its observation. */ }
    });
  }

  accept(state, cx) {
    const key = identity(state);
    if (key !== this.key || state.cursor !== this.state.cursor) {
      this.measurement = null;
      this.refreshAt = 0;
    }
    this.state = state;
    this.key = key;
    this.publish();
    this.wake();
  }

  publish() {
    publishContributions([{
      id: 'usage',
      visible: !!this.key && this.state.connected && this.measurement?.value != null,
      ...(this.measurement ?? {value: null, details: []}),
    }]);
  }

  refresh(cx) {
    if (!this.visible || !this.state?.connected) return;
    if ((this.pending?.key === this.key && this.pending.cursor === this.state.cursor) || !this.key || Date.now() < this.refreshAt) return;
    const key = this.key;
    const cursor = this.state.cursor;
    const pending = {key, cursor};
    this.pending = pending;
    cx.spawn(async cx => {
      try {
        const response = await runProgram('usage');
        if (this.key !== key || this.state.cursor !== cursor) return;
        this.measurement = decodeUsage(response);
        this.refreshAt = Date.now() + 120000;
      } catch (_) {
        if (this.key !== key || this.state.cursor !== cursor) return;
        this.measurement = null;
        this.refreshAt = Date.now() + 60000;
      } finally {
        if (this.pending === pending) this.pending = null;
        this.publish();
        cx.notify();
      }
    });
  }

  render() { return div(); }
}
