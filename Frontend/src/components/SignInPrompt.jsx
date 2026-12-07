/**
 * FILE: src/components/SignInPrompt.jsx
 * ============================================================================
 * English:
 * The dialogue shown when a visitor who is only browsing tries to do something
 * that needs an account — order, like or save.
 *
 * The point is to ask at the moment of intent rather than at the front door.
 * Someone who has just watched a dish being cooked has a reason to sign in;
 * someone who has seen nothing yet does not. So the feed stays open to
 * everyone and this appears only when it has to.
 *
 * It names the action that was attempted ("Log in to order items", "Log in to
 * save reels") so the prompt explains itself, and it offers a way out: keep
 * watching. A prompt with no escape reads as a wall.
 *
 * Hinglish (Crux):
 * Jab sirf browse karne wala visitor order/like/save karne ki koshish karta
 * hai, tab ye dialogue dikhta hai. Idea ye hai ki login darwaze par na maango,
 * balki us waqt maango jab zaroorat pade — jo banda abhi dish bante dekh chuka
 * hai, uske paas sign in karne ki wajah hai. Prompt me wahi kaam likha hota
 * hai jo try kiya gaya tha, aur "keep watching" ka option bhi, warna ye deewar
 * jaisa lagta hai.
 * ============================================================================
 */

import React, { useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

/**
 * SignInPrompt
 * @param {string}   action  What the visitor tried to do: 'order' | 'like' | 'save'
 * @param {function} onClose Dismiss and carry on watching
 */
const SignInPrompt = ({ action = 'order', onClose }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const closeRef = useRef(null)

  // Wording per action. Hinglish: Har action ke liye alag wording.
  const COPY = {
    order: {
      title: 'Log in to order items',
      body: 'Ordering needs an account so the kitchen knows who the order is for. It takes a moment, and you come straight back to this reel.'
    },
    like: {
      title: 'Log in to like reels',
      body: 'Sign in and the dishes you like are kept on your account, ready the next time you open the feed.'
    },
    save: {
      title: 'Log in to save reels',
      body: 'Sign in to keep this dish in your saved list, so you can find it again when you are ready to order.'
    }
  }
  const copy = COPY[action] || COPY.order

  // Escape closes, and focus starts inside the dialogue for keyboard users.
  // Hinglish: Escape se band, aur keyboard users ke liye focus andar aata hai.
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  /**
   * Sends the visitor to sign in, remembering where they were so they return
   * to the same reel rather than the top of the feed.
   * Hinglish: Login par bhejta hai aur yaad rakhta hai ki wo kahan tha, taaki
   * wapas usi reel par aaye, feed ke top par nahi.
   */
  const goToLogin = (path) => {
    onClose?.()
    navigate(path, { state: { from: location.pathname } })
  }

  return (
    <div
      className="signin-prompt-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-prompt-title"
      onClick={onClose}
    >
      <div className="signin-prompt" onClick={(e) => e.stopPropagation()}>
        <i className="ri-lock-unlock-line signin-prompt-icon" aria-hidden="true"></i>

        <h3 className="signin-prompt-title" id="signin-prompt-title">{copy.title}</h3>
        <p className="signin-prompt-body">{copy.body}</p>

        <div className="signin-prompt-actions">
          <button
            type="button"
            className="signin-prompt-primary"
            onClick={() => goToLogin('/user/login')}
          >
            Log in
          </button>
          <button
            type="button"
            className="signin-prompt-secondary"
            onClick={() => goToLogin('/user/register')}
          >
            Create an account
          </button>
        </div>

        {/* Always a way back to simply watching. */}
        {/* Hinglish: Wapas sirf dekhte rehne ka raasta hamesha khula. */}
        <button type="button" className="signin-prompt-dismiss" ref={closeRef} onClick={onClose}>
          Keep watching
        </button>
      </div>
    </div>
  )
}

export default SignInPrompt
