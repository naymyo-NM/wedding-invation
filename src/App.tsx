import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import QRCode from 'qrcode'
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Heart,
  MapPin,
  Music2,
  Pause,
  QrCode,
  Share2,
  X,
} from 'lucide-react'
import { Countdown } from './components/Countdown'
import { Divider, CornerOrnament } from './components/Ornaments'
import { PhotoGallery } from './components/PhotoGallery'
import { RSVPForm } from './components/RSVPForm'
import { weddingConfig } from './data/weddingConfig'
import './App.css'

const notes = [392, 440, 523.25, 440, 392, 329.63, 392, 523.25]

function App() {
  const [opened, setOpened] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [qrImage, setQrImage] = useState('')
  const [shareMessage, setShareMessage] = useState('')
  const [qrError, setQrError] = useState('')
  const audioContext = useRef<AudioContext | null>(null)
  const musicTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (musicTimer.current !== null) window.clearInterval(musicTimer.current)
    if (audioContext.current && audioContext.current.state !== 'closed') {
      void audioContext.current.close()
    }
  }, [])

  useEffect(() => {
    if (!shareOpen) return
    let active = true
    QRCode.toDataURL(window.location.href, {
      width: 240,
      margin: 1,
      color: { dark: '#4c3624', light: '#fffdf8' },
    }).then((url) => {
      if (active) setQrImage(url)
    }).catch(() => {
      if (active) setQrError('The QR code could not be created. Please copy the invitation link instead.')
    })
    return () => { active = false }
  }, [shareOpen])

  function openShareDialog() {
    setQrImage('')
    setQrError('')
    setShareOpen(true)
  }

  function openInvitation() {
    setOpened(true)
    window.setTimeout(() => {
      document.getElementById('invitation')?.scrollIntoView({ behavior: 'smooth' })
    }, 750)
  }

  async function shareInvitation() {
    setShareMessage('')
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${weddingConfig.coupleName} — Wedding Invitation`,
          text: 'We would love for you to celebrate our wedding with us.',
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareMessage('Invitation link copied.')
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setShareMessage('Could not share automatically. You can copy the page link from your browser.')
    }
  }

  function toggleMusic() {
    if (musicOn) {
      if (musicTimer.current !== null) window.clearInterval(musicTimer.current)
      musicTimer.current = null
      if (audioContext.current && audioContext.current.state !== 'closed') {
        void audioContext.current.close()
      }
      audioContext.current = null
      setMusicOn(false)
      return
    }

    try {
      const context = new window.AudioContext()
      audioContext.current = context
      let noteIndex = 0
      const playNote = () => {
        if (context.state !== 'running') return
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        const now = context.currentTime
        oscillator.type = 'sine'
        oscillator.frequency.value = notes[noteIndex % notes.length]
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.12)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15)
        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.start(now)
        oscillator.stop(now + 1.2)
        noteIndex += 1
      }
      playNote()
      musicTimer.current = window.setInterval(playNote, 1300)
      setMusicOn(true)
    } catch {
      setShareMessage('Ambient music is unavailable in this browser.')
    }
  }

  return (
    <main>
      <section className="cover" aria-label="Wedding invitation cover">
        <div className="cover-grain" aria-hidden="true" />
        <header className="cover-topline">
          <a className="wordmark" href="#top" aria-label="Maung Phyo Thu and Ma Ei Moh Moh Htun invitation home">
            <span className="wordmark-mark">P<span>&</span>E</span>
            <span className="wordmark-caption">A day to remember</span>
          </a>
          <span className="topline-date">{weddingConfig.dateLabel}</span>
        </header>

        <div className="cover-center" id="top">
          <motion.div
            className={`cover-book ${opened ? 'cover-book-open' : ''}`}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <CornerOrnament className="cover-corner cover-corner-tl" />
            <CornerOrnament className="cover-corner cover-corner-tr" />
            <CornerOrnament className="cover-corner cover-corner-bl" />
            <CornerOrnament className="cover-corner cover-corner-br" />
            <motion.div
              className="cover-seal"
              animate={opened ? { rotateX: 95, opacity: 0, y: -16 } : { rotateX: 0, opacity: 1, y: 0 }}
              transition={{ duration: 0.72, ease: [0.65, 0, 0.35, 1] }}
            >
              <span className="cover-eyebrow">Together with our families</span>
              <span className="cover-myanmar" lang="my">မင်္ဂလာဆောင် ဖိတ်ကြားလွှာ</span>
              <Divider />
              <h1 className="cover-names">
                <span>{weddingConfig.groom}</span>
                <span className="name-ampersand">&</span>
                <span>{weddingConfig.bride}</span>
              </h1>
              <p className="cover-date">{weddingConfig.dateLabel}</p>
              <span className="cover-seal-mark" aria-hidden="true"><Heart size={20} strokeWidth={1} /></span>
            </motion.div>
            <AnimatePresence>
              {!opened && (
                <motion.div
                  className="cover-ribbon"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                >
                  <span>With love</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            className="cover-invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.8 }}
          >
            <span className="eyebrow">A celebration of love & family</span>
            <p>Two hearts, one beautiful beginning.</p>
            <button className="button button-dark open-button" type="button" onClick={openInvitation}>
              {opened ? 'Return to invitation' : 'Open invitation'}
              {opened ? <ArrowDown size={16} /> : <ArrowRight size={16} />}
            </button>
            <span className="cover-hint">A little note, made just for you</span>
          </motion.div>
        </div>
        <span className="cover-bottom-note">An invitation to celebrate</span>
      </section>

      <AnimatePresence>
        {opened && (
          <motion.div
            className="invitation-content"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <nav className="site-nav" aria-label="Invitation sections">
              <a className="nav-brand" href="#top">P<span>&</span>E</a>
              <div className="nav-links">
                <a href="#details">The day</a>
                <a href="#story">Our story</a>
                <a href="#rsvp">RSVP</a>
              </div>
              <button className="nav-share" type="button" onClick={openShareDialog} aria-label="Share invitation">
                <Share2 size={16} /><span>Share</span>
              </button>
            </nav>

            <section className="section printed-invitation" id="invitation" aria-labelledby="invitation-title">
              <div className="printed-card">
                <div className="printed-page printed-page-left">
                  <CornerOrnament className="page-corner page-corner-tl" />
                  <CornerOrnament className="page-corner page-corner-tr" />
                  <CornerOrnament className="page-corner page-corner-bl" />
                  <CornerOrnament className="page-corner page-corner-br" />
                  <span className="page-kicker">With the blessings of our families</span>
                  <h2 className="printed-heading" id="invitation-title" lang="my">မင်္ဂလာဆောင် ဖိတ်ကြားလွှာ</h2>
                  <Divider />
                  <p className="printed-copy">{weddingConfig.invitationMessage}</p>
                  <div className="printed-couple">
                    <span lang="my">{weddingConfig.groomMyanmar}</span>
                    <span className="printed-credential">{weddingConfig.groomCredential}</span>
                    <span className="printed-ampersand">&</span>
                    <span lang="my">{weddingConfig.brideMyanmar}</span>
                    <span className="printed-credential">{weddingConfig.brideCredential}</span>
                  </div>
                  <p className="printed-names-latin">{weddingConfig.coupleName}</p>
                  <Divider className="small-divider" />
                  <div className="printed-date">
                    <CalendarDays size={16} strokeWidth={1.4} />
                    <span>{weddingConfig.dateLabel}</span>
                  </div>
                  <div className="printed-date">
                    <Clock3 size={16} strokeWidth={1.4} />
                    <span>{weddingConfig.time}</span>
                  </div>
                  <p className="myanmar-date" lang="my">{weddingConfig.myanmarDate}</p>
                  <span className="printed-blessing">With joy in our hearts, we invite you</span>
                </div>
                <div className="printed-page printed-page-right">
                  <CornerOrnament className="page-corner page-corner-tl" />
                  <CornerOrnament className="page-corner page-corner-tr" />
                  <CornerOrnament className="page-corner page-corner-bl" />
                  <CornerOrnament className="page-corner page-corner-br" />
                  <span className="page-kicker">A new chapter begins</span>
                  <div className="page-heart"><Heart size={18} strokeWidth={1.2} /></div>
                  <h3 className="family-heading" lang="my">ချစ်ခြင်းမေတ္တာဖြင့် ဖိတ်ကြားအပ်ပါသည်</h3>
                  <p className="family-copy">{weddingConfig.familyMessage}</p>
                  <Divider />
                  <span className="detail-eyebrow">The celebration</span>
                  <h3 className="venue-name">{weddingConfig.venue}</h3>
                  <p className="venue-address">{weddingConfig.address}</p>
                  <a className="text-link" href={weddingConfig.mapsUrl} target="_blank" rel="noreferrer">
                    View venue on map <ArrowRight size={14} />
                  </a>
                  <div className="page-signoff">
                    <span>We would be honoured by your presence</span>
                    <strong>{weddingConfig.coupleName}</strong>
                  </div>
                </div>
              </div>
              <p className="under-card-note">A digital keepsake inspired by the beauty of a traditional invitation</p>
            </section>

            <section className="section details-section" id="details">
              <div className="section-heading">
                <span className="eyebrow">Save the date</span>
                <h2>The day we say <em>“I do”</em></h2>
                <p>A day made more beautiful with you by our side.</p>
              </div>
              <Countdown />
              <div className="details-grid">
                <article className="detail-card">
                  <span className="detail-icon"><CalendarDays size={19} strokeWidth={1.5} /></span>
                  <span className="eyebrow">When</span>
                  <h3>{weddingConfig.dateLabel}</h3>
                  <p>{weddingConfig.time}</p>
                  <p className="calendar-note" lang="my">{weddingConfig.myanmarDate}</p>
                </article>
                <article className="detail-card">
                  <span className="detail-icon"><MapPin size={19} strokeWidth={1.5} /></span>
                  <span className="eyebrow">Where</span>
                  <h3>{weddingConfig.venue}</h3>
                  <p>{weddingConfig.address}</p>
                  <a className="text-link" href={weddingConfig.mapsUrl} target="_blank" rel="noreferrer">
                    Get directions <ArrowRight size={14} />
                  </a>
                </article>
              </div>
            </section>

            <section className="section schedule-section" aria-labelledby="schedule-heading">
              <div className="section-heading">
                <span className="eyebrow">The order of the day</span>
                <h2 id="schedule-heading">A day to <em>remember</em></h2>
              </div>
              <div className="schedule-list">
                {weddingConfig.schedule.map((event, index) => {
                  if (!('title' in event)) {
                    return (
                      <p className="schedule-note" key={`schedule-note-${index}`} lang="my">
                        {'detail' in event ? event.detail : ''}
                      </p>
                    )
                  }

                  return (
                    <article className="schedule-item" key={`${event.time}-${event.title}`}>
                      <span className="schedule-time">{event.time}</span>
                      <div className="schedule-event">
                        <h3>{event.title}</h3>
                        <p>{'detail' in event ? event.detail : ''}</p>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>

            <section className="section couple-section" id="story">
              <div className="couple-photo-wrap">
                <img src={weddingConfig.photos.couple} alt={`${weddingConfig.groom} and ${weddingConfig.bride} celebrating together`} loading="lazy" />
                <span className="photo-caption">A little more in love, every day</span>
                <CornerOrnament className="photo-ornament" />
              </div>
              <div className="couple-copy">
                <span className="eyebrow">The ones getting married</span>
                <h2>Our story,<br /><em>our forever.</em></h2>
                <Divider />
                <p className="couple-names">{weddingConfig.coupleName}</p>
                <p className="couple-message">
                  Somewhere between all our ordinary days, we found something extraordinary. We can’t wait to begin this next chapter surrounded by the people we love most.
                </p>
                <p className="couple-myanmar" lang="my">{weddingConfig.groomMyanmar} <span>နှင့်</span> {weddingConfig.brideMyanmar}</p>
              </div>
            </section>

            <section className="section gallery-section" aria-labelledby="gallery-heading">
              <div className="section-heading">
                <span className="eyebrow">Little moments, lasting memories</span>
                <h2 id="gallery-heading">A glimpse of <em>us</em></h2>
                <p>A few frames from the story we’re so happy to share.</p>
              </div>
              <PhotoGallery photos={weddingConfig.photos.gallery} />
            </section>

            <section className="section rsvp-section" id="rsvp">
              <div className="rsvp-intro">
                <span className="eyebrow">Kindly reply</span>
                <h2>Will you join <em>us?</em></h2>
                <p>Your presence is the loveliest gift. Please let us know if you can celebrate with us.</p>
                <span className="rsvp-deadline">{weddingConfig.rsvp.deadline}</span>
              </div>
              <RSVPForm />
            </section>

            <section className="closing-note">
              <Heart size={18} strokeWidth={1.2} />
              <p>We can’t wait to celebrate with you.</p>
              <span>With love, {weddingConfig.coupleName}</span>
            </section>

            <footer className="site-footer">
              <a className="footer-monogram" href="#top">P<span>&</span>E</a>
              <span>{weddingConfig.dateLabel}</span>
              <div className="footer-actions">
                <button className="footer-action" type="button" onClick={toggleMusic} aria-pressed={musicOn}>
                  {musicOn ? <Pause size={15} /> : <Music2 size={15} />}
                  {musicOn ? 'Pause music' : 'Play music'}
                </button>
                <button className="footer-action" type="button" onClick={shareInvitation}><Share2 size={15} /> Share</button>
                <button className="footer-action" type="button" onClick={openShareDialog}><QrCode size={15} /> QR code</button>
              </div>
              <span className="footer-credit">Made with love for our favourite people</span>
              {shareMessage && <span className="share-feedback" role="status">{shareMessage}</span>}
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shareOpen && (
          <motion.div
            className="share-modal-backdrop"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setShareOpen(false)
            }}
          >
            <motion.section
              className="share-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="share-title"
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
            >
              <button className="share-modal-close icon-button" type="button" aria-label="Close share options" onClick={() => setShareOpen(false)}><X size={19} /></button>
              <span className="eyebrow">Pass the love along</span>
              <h2 id="share-title">Share our invitation</h2>
              <p>We’d love for you to share our happy news.</p>
              {qrImage ? <img className="qr-image" src={qrImage} alt="QR code for this wedding invitation" /> : qrError ? <p className="qr-error" role="alert">{qrError}</p> : <div className="qr-loading"><span className="loading-spinner" />Preparing your QR code…</div>}
              <button className="button button-dark share-link-button" type="button" onClick={() => { void shareInvitation() }}>
                <Share2 size={15} /> Share invitation link
              </button>
              <span className="qr-caption"><Check size={13} /> Scan to open on any phone</span>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">{musicOn ? 'Ambient music is playing' : 'Ambient music is off'}</span>
    </main>
  )
}

export default App
