/**
 * FILE: src/components/ErrorBoundary.jsx
 * ============================================================================
 * English:
 * Catches render-time errors anywhere below it and shows a recovery screen
 * instead of letting React unmount the whole tree.
 *
 * Without this, one thrown error in any component -- a reel with a missing
 * field, an undefined partner, a bad array index -- blanked the entire app to
 * white with only a console message the user never sees. The page became
 * unusable and the only fix was a manual reload the user had to think of
 * themselves.
 *
 * This has to be a class component: componentDidCatch and
 * getDerivedStateFromError have no hook equivalent.
 *
 * Note it catches errors thrown while RENDERING. It does not catch rejected
 * promises from fetch calls -- those are handled by the catch blocks in each
 * page, which is why those still matter.
 *
 * Hinglish (Crux):
 * Ye apne neeche kisi bhi component me render ke waqt aane wali error ko pakad
 * leta hai aur ek recovery screen dikhata hai. Pehle ek choti si error se poora
 * app safed ho jata tha aur user ko pata hi nahi chalta ki kya hua -- sirf
 * console me message aata tha. Ab reload ka button milta hai.
 *
 * Class component hona zaroori hai kyunki componentDidCatch ka koi hook nahi hai.
 * Dhyan rahe: ye sirf render errors pakadta hai, fetch ke rejected promise nahi.
 * ============================================================================
 */

import React from 'react'

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false, message: '' }
    }

    /**
     * English: Flips the boundary into its error state so the next render shows the fallback.
     * Hinglish: Error aane par state badal deta hai taaki fallback screen render ho.
     */
    static getDerivedStateFromError(error) {
        return { hasError: true, message: error?.message || '' }
    }

    /**
     * English: Side-effect hook for logging. Kept to console for now; this is the
     * single place to wire Sentry or any other reporter into later.
     * Hinglish: Logging ke liye. Aage Sentry jaisa tool lagana ho to bas yahan lagega.
     */
    componentDidCatch(error, errorInfo) {
        console.error('[ErrorBoundary] a render error was caught:', error, errorInfo)
    }

    handleReload = () => {
        window.location.reload()
    }

    render() {
        if (!this.state.hasError) return this.props.children

        return (
            <main className="eb-wrap">
                <div className="eb-card">
                    <div className="eb-icon" aria-hidden="true">
                        <i className="ri-error-warning-line"></i>
                    </div>

                    <h1 className="eb-title">Something broke on this screen</h1>

                    <p className="eb-body">
                        This is a bug on our side, not something you did. Reloading
                        usually clears it.
                    </p>

                    {/* The message helps when the user reports the bug. Hinglish:
                        Error ka message dikhate hain taaki user bata sake kya hua. */}
                    {this.state.message && (
                        <p className="eb-detail">{this.state.message}</p>
                    )}

                    <div className="eb-actions">
                        <button
                            type="button"
                            className="eb-btn eb-btn-primary"
                            onClick={this.handleReload}
                        >
                            <i className="ri-refresh-line" aria-hidden="true"></i>
                            Reload the page
                        </button>
                        <a href="/" className="eb-btn eb-btn-ghost">Go to home</a>
                    </div>
                </div>
            </main>
        )
    }
}

export default ErrorBoundary
