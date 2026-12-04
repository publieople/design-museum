import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  label?: string
  /** 由调用方传入当前语言的提示语（类组件里用不了 hook） */
  message?: string
}

interface State {
  error: Error | null
}

/** 一个 demo 崩掉不应该带走整页——尤其是 #/debug/all 要把全部 demo 同时挂起来 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-[12px] border border-accent/40 bg-raised p-4 text-sm">
          <p className="font-mono text-xs text-accent">
            {this.props.label ?? 'demo'} {this.props.message ?? ''}
          </p>
          <p className="mt-2 break-all text-muted">{this.state.error.message}</p>
        </div>
      )
    }
    return this.props.children
  }
}
