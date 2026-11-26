import { useState, type FormEvent } from 'react'
import { Check, Send } from 'lucide-react'
import { weddingConfig } from '../data/weddingConfig'

type SubmissionResponse = {
  type: 'wedding-rsvp-result'
  requestId: string
  success: boolean
  message: string
}

type RSVPValues = {
  guestName: string
  attendance: string
  attendees: string
  message: string
  website: string
}

type SubmissionState = 'idle' | 'submitting' | 'success' | 'error'

function isSubmissionResponse(value: unknown): value is SubmissionResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    value.type === 'wedding-rsvp-result' &&
    'requestId' in value &&
    typeof value.requestId === 'string' &&
    'success' in value &&
    typeof value.success === 'boolean' &&
    'message' in value &&
    typeof value.message === 'string'
  )
}

function restoreFormValues(form: HTMLFormElement, values: RSVPValues) {
  const guestName = form.elements.namedItem('guestName')
  const attendance = form.elements.namedItem('attendance')
  const attendees = form.elements.namedItem('attendees')
  const message = form.elements.namedItem('message')
  const website = form.elements.namedItem('website')

  if (guestName instanceof HTMLInputElement) guestName.value = values.guestName
  if (attendance instanceof HTMLSelectElement) attendance.value = values.attendance
  if (attendees instanceof HTMLSelectElement) attendees.value = values.attendees
  if (message instanceof HTMLTextAreaElement) message.value = values.message
  if (website instanceof HTMLInputElement) website.value = values.website
}

function submitToGoogleSheet(endpoint: string, values: RSVPValues): Promise<void> {
  return new Promise((resolve, reject) => {
    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const frameName = `rsvp-response-${requestId}`
    const iframe = document.createElement('iframe')
    const form = document.createElement('form')
    let timeoutId = 0

    iframe.name = frameName
    iframe.title = 'RSVP submission response'
    iframe.style.display = 'none'

    form.action = endpoint
    form.method = 'POST'
    form.target = frameName
    form.style.display = 'none'

    const formValues = { ...values, requestId }
    Object.entries(formValues).forEach(([name, value]) => {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = name
      input.value = value
      form.append(input)
    })

    function cleanup() {
      window.removeEventListener('message', handleMessage)
      window.clearTimeout(timeoutId)
      form.remove()
      iframe.remove()
    }

    function handleMessage(event: MessageEvent<unknown>) {
      if (event.source !== iframe.contentWindow) return
      if (!isSubmissionResponse(event.data) || event.data.requestId !== requestId) return

      cleanup()
      if (event.data.success) {
        resolve()
      } else {
        reject(new Error(event.data.message || 'The RSVP could not be saved. Please try again.'))
      }
    }

    window.addEventListener('message', handleMessage)
    timeoutId = window.setTimeout(() => {
      cleanup()
      reject(new Error('The RSVP service did not respond. Please try again in a moment.'))
    }, 30_000)

    try {
      document.body.append(iframe, form)
      form.submit()
    } catch {
      cleanup()
      reject(new Error('Could not send your RSVP. Please check your connection and try again.'))
    }
  })
}

export function RSVPForm() {
  const [submittedName, setSubmittedName] = useState('')
  const [submissionState, setSubmissionState] = useState<SubmissionState>('idle')
  const [statusMessage, setStatusMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const guestName = String(formData.get('guestName') ?? '').trim()
    const endpoint = import.meta.env.VITE_GOOGLE_SHEETS_WEB_APP_URL?.trim()

    if (!guestName) {
      setSubmissionState('error')
      setStatusMessage('Please enter your name.')
      return
    }

    if (!endpoint) {
      setSubmissionState('error')
      setStatusMessage('Google Sheets is not connected yet. Please contact the couple directly.')
      return
    }

    setSubmissionState('submitting')
    setStatusMessage('')
    const values: RSVPValues = {
      guestName,
      attendance: String(formData.get('attendance') ?? ''),
      attendees: String(formData.get('attendees') ?? ''),
      message: String(formData.get('message') ?? '').trim(),
      website: String(formData.get('website') ?? ''),
    }

    try {
      const submission = submitToGoogleSheet(endpoint, values)
      form.reset()
      await submission
      setSubmittedName(guestName)
      setSubmissionState('success')
    } catch (error) {
      restoreFormValues(form, values)
      setSubmissionState('error')
      setStatusMessage(error instanceof Error ? error.message : 'Your RSVP could not be saved. Please try again.')
    }
  }

  function updateResponse() {
    setSubmittedName('')
    setSubmissionState('idle')
    setStatusMessage('')
  }

  return (
    <div className="rsvp-card">
      {submissionState === 'success' ? (
        <div className="rsvp-success" role="status">
          <span className="success-icon"><Check size={21} /></span>
          <h3>Thank you, {submittedName}.</h3>
          <p>Your RSVP has been saved. We can’t wait to celebrate with you.</p>
          <button className="text-button" type="button" onClick={updateResponse}>
            Update your response
          </button>
        </div>
      ) : (
        <form className="rsvp-form" onSubmit={handleSubmit}>
          <label>
            Your name
            <input name="guestName" type="text" autoComplete="name" placeholder="How should we address you?" required maxLength={80} disabled={submissionState === 'submitting'} />
          </label>
          <div className="form-row">
            <label>
              Attending?
              <select name="attendance" defaultValue="accept" required disabled={submissionState === 'submitting'}>
                <option value="accept">Joyfully accepts</option>
                <option value="decline">Regretfully declines</option>
              </select>
            </label>
            <label>
              Guests
              <select name="attendees" defaultValue="1" required disabled={submissionState === 'submitting'}>
                {Array.from({ length: weddingConfig.rsvp.maxGuests }, (_, index) => (
                  <option value={index + 1} key={index + 1}>{index + 1}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            A note for the couple <span className="optional-label">Optional</span>
            <textarea name="message" rows={3} maxLength={300} placeholder="Share a little love…" disabled={submissionState === 'submitting'} />
          </label>
          <div className="honeypot" aria-hidden="true">
            <label>
              Leave this field empty
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <button className="button button-dark rsvp-submit" type="submit" disabled={submissionState === 'submitting'}>
            {submissionState === 'submitting' ? 'Sending your reply…' : 'Send your reply'}
            {submissionState !== 'submitting' && <Send size={15} strokeWidth={1.7} />}
          </button>
          {statusMessage && (
            <p className={`form-status form-status-${submissionState}`} role={submissionState === 'error' ? 'alert' : 'status'}>
              {statusMessage}
            </p>
          )}
          <p className="form-note">{weddingConfig.rsvp.deadline}. Your reply will be sent to the couple.</p>
        </form>
      )}
    </div>
  )
}
