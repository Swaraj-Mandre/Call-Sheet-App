import Icon from './Icon.jsx'
import { buildShareLink } from '../lib/share.js'

// Share and Print, above the finished sheet.
// Share uses the phone's own share menu (WhatsApp, email...) when the
// browser has one, and falls back to copying the link everywhere else.
export default function SheetActions({ sheet, onNotify }) {
  async function handleShare() {
    const url = buildShareLink(sheet)
    const title = sheet.title ? `Call sheet: ${sheet.title}` : 'Call sheet'

    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        if (error.name === 'AbortError') return // the person closed the menu
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      onNotify('Link copied. Anyone with it can open this sheet.')
    } catch {
      onNotify('Could not copy the link on this browser.')
    }
  }

  return (
    <div className="sheet-actions">
      <button type="button" className="button button--quiet" onClick={() => window.print()}>
        <Icon name="print" /> Print
      </button>
      <button type="button" className="button button--primary" onClick={handleShare}>
        <Icon name="share" /> Share
      </button>
    </div>
  )
}
