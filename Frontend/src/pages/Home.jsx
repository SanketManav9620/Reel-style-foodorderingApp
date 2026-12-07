/**
 * FILE: src/pages/Home.jsx
 * ============================================================================
 * English:
 * Public landing page for Reel Food — the front door for both sign-in paths.
 *
 * Layout:
 * 1. Signage bar — the brand and the two ways in (watch, or cook)
 * 2. Hero — the claim, beside ONE reel playing in a phone-shaped frame with
 *    the dish, kitchen and price on an enamel caption slab
 * 3. "On the pass today" — the real dishes in the app. Picking one swaps the
 *    hero reel, so the entire page runs on a single <video> element instead
 *    of a dozen autoplaying files
 * 4. Three steps — watch, pick, order
 * 5. Two doors — diners in turmeric, kitchens in brass, each with log in and
 *    register. Colour here is information: turmeric means eat, brass means cook
 * 6. Footer — what this is and where, with no invented statistics anywhere
 *
 * Hinglish (Crux):
 * Ye landing page do darwaze deti hai: ek khane wale ke liye, ek kitchen ke liye.
 * Poore page me sirf EK video element hai — neeche dish par click karne se usi
 * video ka source badal jata hai, isliye page halka rehta hai.
 * Koi jhootha number (50,000 reels, 4.9 rating waghera) yahan nahi hai — jo likha
 * hai wo app asli me karti hai.
 * ============================================================================
 */

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { reelUrl } from '../config/reels'

/**
 * What is on the pass. These are the same twelve reels the feed plays, so the
 * landing page is showing the actual catalogue rather than placeholder art.
 * Hinglish: Yahi barah reels feed me bhi chalti hain — landing page asli
 * catalogue dikha raha hai, dummy content nahi.
 */
const pass = [
  {
    id: 1,
    url: reelUrl(1),
    dish: 'Hyderabadi dum biryani',
    kitchen: 'Royal Biryani House',
    area: 'Koramangala',
    price: 349,
    note: 'Sealed and slow-cooked on dum for two hours'
  },
  {
    id: 2,
    url: reelUrl(2),
    dish: 'Double cheeseburger',
    kitchen: 'Burger Palace',
    area: 'HSR Layout',
    price: 299,
    note: 'Two patties straight off the open flame'
  },
  {
    id: 3,
    url: reelUrl(3),
    dish: 'Wood-fired margherita',
    kitchen: 'Napoli Oven Co.',
    area: 'Indiranagar',
    price: 449,
    note: 'Sixty-hour dough, ninety seconds in the oven'
  },
  {
    id: 4,
    url: reelUrl(4),
    dish: 'Paneer tikka masala',
    kitchen: 'Tandoor Tales',
    area: 'Jayanagar',
    price: 329,
    note: 'Charred in the tandoor, finished in the gravy'
  },
  {
    id: 5,
    url: reelUrl(5),
    dish: 'Crispy masala dosa',
    kitchen: 'Dosa Junction',
    area: 'Malleshwaram',
    price: 179,
    note: 'Fermented overnight, spread thin on cast iron'
  },
  {
    id: 6,
    url: reelUrl(6),
    dish: 'Tandoori butter naan',
    kitchen: 'Tandoor Tales',
    area: 'Jayanagar',
    price: 99,
    note: 'Slapped on the clay wall, pulled out blistered'
  },
  {
    id: 7,
    url: reelUrl(7),
    dish: 'Creamy alfredo penne',
    kitchen: 'Napoli Oven Co.',
    area: 'Indiranagar',
    price: 359,
    note: 'Cream reduced slowly, parmesan folded through'
  },
  {
    id: 8,
    url: reelUrl(8),
    dish: 'Hakka noodles',
    kitchen: 'Wok and Roll',
    area: 'Whitefield',
    price: 269,
    note: 'Three minutes in a wok on full flame'
  },
  {
    id: 9,
    url: reelUrl(9),
    dish: 'Steamed chicken momos',
    kitchen: 'Wok and Roll',
    area: 'Whitefield',
    price: 199,
    note: 'Pleated by hand, steamed in bamboo baskets'
  },
  {
    id: 10,
    url: reelUrl(10),
    dish: 'Molten chocolate cake',
    kitchen: 'Sugar and Spoon',
    area: 'Koramangala',
    price: 249,
    note: 'Liquid centre, ganache poured on top'
  },
  {
    id: 11,
    url: reelUrl(11),
    dish: 'Iced caramel cold coffee',
    kitchen: 'The Liquid Lounge',
    area: 'Indiranagar',
    price: 189,
    note: 'Double espresso over ice, salted caramel'
  },
  {
    id: 12,
    url: reelUrl(12),
    dish: 'Berry burst mocktail',
    kitchen: 'The Liquid Lounge',
    area: 'Indiranagar',
    price: 229,
    note: 'Muddled berries, lime and soda, no syrup'
  }
]

/**
 * The three things a diner actually does here. A numbered sequence, because
 * this genuinely is one.
 * Hinglish: Diner ke teen kaam — dekho, chuno, order karo.
 */
const steps = [
  {
    id: 1,
    title: 'Watch',
    copy: 'Scroll the feed. Every reel is one dish, filmed in the kitchen that cooks it, with the price on screen.'
  },
  {
    id: 2,
    title: 'Pick',
    copy: 'Like a dish to keep it, save it for later, or open that kitchen’s full menu from the video.'
  },
  {
    id: 3,
    title: 'Order',
    copy: 'Order the dish from the reel you just watched, from the kitchen you just watched cook it.'
  }
]

const Home = () => {
  // Which dish on the pass the hero reel is showing.
  // Hinglish: Hero reel me is waqt kaunsi dish chal rahi hai.
  const [activeIndex, setActiveIndex] = useState(0)

  // Whether the hero reel is running, so people can stop it.
  // Hinglish: Hero video chal rahi hai ya ruki hui hai.
  const [heroPlaying, setHeroPlaying] = useState(true)

  // The full-size player. Null means closed.
  // Hinglish: Bada video player — null matlab band hai.
  const [playerItem, setPlayerItem] = useState(null)

  const heroVideoRef = useRef(null)
  const playerCloseRef = useRef(null)
  const lastFocusedRef = useRef(null)
  const passRailRef = useRef(null)

  const active = pass[activeIndex]

  // Someone who has asked for less motion gets a reel that loops quietly
  // instead of one that walks itself through twelve kitchens.
  // Hinglish: Jisne motion kam karne ko kaha hai, uske liye video loop hogi,
  // apne aap agli dish par nahi jayegi.
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /**
   * Swap the single hero <video> source when the active dish changes.
   * Hinglish: Active dish badalne par wahi ek video element ka source badal dete hain.
   */
  useEffect(() => {
    const video = heroVideoRef.current
    if (!video) return
    video.src = active.url
    video.load()
    if (heroPlaying) {
      const attempt = video.play()
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {})
    }
    // heroPlaying is read, not watched: pausing must not reload the file.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active.url])

  const showDish = (index) => {
    setActiveIndex(((index % pass.length) + pass.length) % pass.length)
  }

  /**
   * A reel that finishes moves on to the next dish, the way the feed does.
   * Hinglish: Video khatam hone par agli dish — jaise feed me hota hai.
   */
  const onHeroEnded = () => {
    if (reducedMotion) {
      const video = heroVideoRef.current
      if (video) {
        video.currentTime = 0
        const attempt = video.play()
        if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {})
      }
      return
    }
    showDish(activeIndex + 1)
  }

  const toggleHero = () => {
    const video = heroVideoRef.current
    if (!video) return
    if (video.paused) {
      const attempt = video.play()
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {})
      setHeroPlaying(true)
    } else {
      video.pause()
      setHeroPlaying(false)
    }
  }

  // Keep the playing dish in view on the rail. The rail is scrolled directly
  // rather than with scrollIntoView, because that would drag the whole page
  // down to the rail every time a reel ended.
  // Hinglish: Rail ko khud scroll karte hain. scrollIntoView use karte to reel
  // khatam hone par poora page neeche khisak jata.
  useEffect(() => {
    const rail = passRailRef.current
    if (!rail) return
    const chip = rail.querySelector('[data-active="true"]')
    if (!chip) return
    const target =
      chip.offsetLeft - rail.clientWidth / 2 + chip.clientWidth / 2
    const left = Math.max(0, Math.min(target, rail.scrollWidth - rail.clientWidth))
    if (typeof rail.scrollTo === 'function') {
      rail.scrollTo({ left, behavior: 'smooth' })
    } else {
      rail.scrollLeft = left
    }
  }, [activeIndex])

  /**
   * Open the full player, remembering what had focus so it can be given back.
   * Hinglish: Player kholte waqt yaad rakhte hain focus kahan tha, band karne par wapas dete hain.
   */
  const openPlayer = (item) => {
    lastFocusedRef.current = document.activeElement
    setPlayerItem(item)
  }

  const closePlayer = useCallback(() => {
    setPlayerItem(null)
    const previous = lastFocusedRef.current
    if (previous && typeof previous.focus === 'function') previous.focus()
  }, [])

  // Escape closes the player, and the close button takes focus when it opens.
  // Hinglish: Escape dabane par player band, aur khulte hi close button par focus.
  useEffect(() => {
    if (!playerItem) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closePlayer()
    }
    window.addEventListener('keydown', onKeyDown)
    if (playerCloseRef.current) playerCloseRef.current.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [playerItem, closePlayer])

  return (
    <div className="lp">
      <a className="skip-to-content" href="#doors">
        Skip to sign in
      </a>

      {/* Signage bar: the brand, and the two ways in */}
      {/* Hinglish: Top par brand aur andar jane ke do raste */}
      <header className="lp-nav">
        <Link to="/" className="lp-mark" aria-label="Reel Food, home">
          <span className="lp-mark-plate" aria-hidden="true">
            <i className="ri-restaurant-line"></i>
          </span>
          <span className="lp-mark-name">
            Reel
            <span className="lp-mark-name-alt">Food</span>
          </span>
        </Link>

        <nav className="lp-nav-links" aria-label="Sign in">
          <Link to="/feed" className="lp-nav-link">
            Watch reels
          </Link>
          <Link to="/partner/login" className="lp-nav-link lp-nav-link-brass">
            Kitchen sign in
          </Link>
        </nav>
      </header>

      {/* Hero: the claim, and the product doing its job beside it */}
      {/* Hinglish: Ek taraf baat, dusri taraf asli reel chalti hui */}
      <main className="lp-hero">
        <div className="lp-claim-col">
          <h1 className="lp-claim">
            Watch it being made.
            <br />
            Then order it.
          </h1>

          <p className="lp-lede measure">
            Reel Food is a feed of short videos from kitchens near you. One reel,
            one dish &mdash; cooked on camera, priced on screen, from a kitchen
            you can open and read.
          </p>

          {/* The feed is open to everyone, so the main call to action goes
              straight into it. Asking for an account before anyone has seen a
              single dish is asking for trust that has not been earned yet;
              the prompt to sign in comes later, when there is a reason.
              Hinglish: Feed sabke liye khuli hai, isliye main button seedha
              usi me le jata hai. Ek bhi dish dekhe bina login maangna bekar
              hai — login tab maangenge jab wajah ho. */}
          <div className="lp-cta-row">
            <Link to="/feed" className="lp-btn lp-btn-primary">
              Start watching
            </Link>
            <Link to="/partner/register" className="lp-btn lp-btn-quiet">
              List your kitchen
            </Link>
          </div>

          <p className="lp-no-account-note">
            No account needed to browse &mdash; <Link to="/user/login">log in</Link>{' '}
            when you want to order or save a dish.
          </p>

          <p className="lp-claim-foot">
            Two doors, and they are different jobs: one for the person eating,
            one for the kitchen cooking.
          </p>
        </div>

        {/* One video for the whole page. The rail below swaps its source. */}
        {/* Hinglish: Poore page me yahi ek video hai, neeche ki rail iska source badalti hai */}
        <figure className="lp-screen">
          <div className="lp-screen-frame">
            <ol className="lp-screen-ticks" aria-hidden="true">
              {pass.map((item, index) => (
                <li
                  key={item.id}
                  className={`lp-screen-tick ${index === activeIndex ? 'is-on' : ''}`}
                ></li>
              ))}
            </ol>

            <video
              ref={heroVideoRef}
              className="lp-screen-video"
              src={pass[0].url}
              autoPlay
              muted
              playsInline
              preload="metadata"
              onEnded={onHeroEnded}
              aria-label={`${active.dish} being cooked at ${active.kitchen}`}
            />

            <div className="lp-screen-shade" aria-hidden="true"></div>

            <button
              type="button"
              className="lp-screen-toggle"
              onClick={toggleHero}
              aria-label={heroPlaying ? 'Pause the reel' : 'Play the reel'}
            >
              <i className={heroPlaying ? 'ri-pause-mini-fill' : 'ri-play-mini-fill'}></i>
            </button>

            <button
              type="button"
              className="lp-screen-step lp-screen-step-next"
              onClick={() => showDish(activeIndex + 1)}
              aria-label="Next dish"
            >
              <i className="ri-arrow-down-s-line"></i>
            </button>
          </div>

          {/* The caption slab: what you are watching, and what it costs */}
          {/* Hinglish: Niche wali patti — dish, kitchen aur daam */}
          <figcaption className="lp-screen-meta">
            <span className="lp-screen-dish">{active.dish}</span>
            <span className="lp-screen-kitchen">
              {active.kitchen}, {active.area}
            </span>
            <span className="lp-screen-price tabular">&#8377;{active.price}</span>
            <button
              type="button"
              className="lp-screen-expand"
              onClick={() => openPlayer(active)}
            >
              <i className="ri-fullscreen-line" aria-hidden="true"></i>
              Full size
            </button>
          </figcaption>
        </figure>
      </main>

      {/* The pass: the real catalogue, and the control for the hero reel */}
      {/* Hinglish: Asli dish list — click karne par upar wali reel badal jati hai */}
      <section className="lp-pass" id="pass" aria-labelledby="pass-title">
        <div className="lp-pass-head">
          <h2 className="lp-pass-title" id="pass-title">
            On the pass today
          </h2>
          <p className="lp-pass-hint">
            Pick a dish to watch it cooking above.
          </p>
        </div>

        <ul className="lp-pass-rail" ref={passRailRef}>
          {pass.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                data-active={index === activeIndex}
                className={`lp-pass-chip ${index === activeIndex ? 'is-showing' : ''}`}
                onClick={() => showDish(index)}
                aria-current={index === activeIndex ? 'true' : undefined}
              >
                <span className="lp-pass-dish">{item.dish}</span>
                <span className="lp-pass-note">{item.note}</span>
                <span className="lp-pass-foot">
                  <span className="lp-pass-kitchen">{item.kitchen}</span>
                  <span className="lp-pass-price tabular">&#8377;{item.price}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Three steps, because this is a sequence */}
      {/* Hinglish: Teen step — dekho, chuno, order karo */}
      <section className="lp-steps" aria-label="How Reel Food works">
        {steps.map((step) => (
          <article className="lp-step" key={step.id}>
            <span className="lp-step-num tabular" aria-hidden="true">
              {step.id}
            </span>
            <h2 className="lp-step-title">{step.title}</h2>
            <p className="lp-step-copy">{step.copy}</p>
          </article>
        ))}
      </section>

      {/* Two doors. Deliberately unequal: most visitors are here to eat. */}
      {/* Hinglish: Do darwaze — ek khane walon ke liye, ek kitchen walon ke liye */}
      <section className="lp-doors" id="doors" aria-label="Sign in or create an account">
        <div className="lp-door lp-door-diner">
          <p className="lp-door-for">For the person eating</p>
          <h2 className="lp-door-title">Watch, then order</h2>
          <p className="lp-door-copy measure">
            A vertical feed of dishes from kitchens around you. Nothing to read
            through first &mdash; you see the food before you choose it.
          </p>
          <ul className="lp-door-list">
            <li>One dish per reel, with the price on the video</li>
            <li>Save a dish and come back to it later</li>
            <li>Open any kitchen&rsquo;s full menu from the reel</li>
          </ul>
          <div className="lp-door-actions">
            <Link to="/feed" className="lp-btn lp-btn-primary">
              Browse the feed
            </Link>
            <Link to="/user/login" className="lp-btn lp-btn-quiet">
              Log in
            </Link>
          </div>
        </div>

        <div className="lp-door lp-door-kitchen">
          <p className="lp-door-for">For the kitchen cooking</p>
          <h2 className="lp-door-title">Post the dish, not a photo</h2>
          <p className="lp-door-copy measure">
            List what you cook as short reels. People order the dish they have
            just watched come out of your kitchen.
          </p>
          <ul className="lp-door-list">
            <li>Upload a reel straight from your phone</li>
            <li>Set the price and describe each dish</li>
            <li>See which dishes get liked and saved</li>
          </ul>
          <div className="lp-door-actions">
            <Link to="/partner/login" className="lp-btn lp-btn-brass">
              Kitchen log in
            </Link>
            <Link to="/partner/register" className="lp-btn lp-btn-quiet">
              Register a kitchen
            </Link>
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <p className="lp-foot-line">
          Reel Food &mdash; Bengaluru. Watch the dish, then order it.
        </p>
        <nav className="lp-foot-links" aria-label="Sign in">
          <Link to="/feed">Watch reels</Link>
          <Link to="/partner/login">Kitchen sign in</Link>
          <a href="#pass">On the pass today</a>
        </nav>
      </footer>

      {/* Full-size player */}
      {/* Hinglish: Poora video dekhne ka dialog */}
      {playerItem && (
        <div className="lp-player" onClick={closePlayer}>
          <div
            className="lp-player-box"
            role="dialog"
            aria-modal="true"
            aria-label={`${playerItem.dish} from ${playerItem.kitchen}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              ref={playerCloseRef}
              className="lp-player-close"
              onClick={closePlayer}
              aria-label="Close the player"
            >
              <i className="ri-close-line"></i>
            </button>

            <video
              className="lp-player-video"
              src={playerItem.url}
              controls
              autoPlay
              loop
              playsInline
            />

            <div className="lp-player-bar">
              <span className="lp-player-dish">{playerItem.dish}</span>
              <span className="lp-player-kitchen">
                {playerItem.kitchen}, {playerItem.area}
              </span>
              <span className="lp-player-price tabular">&#8377;{playerItem.price}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Home
