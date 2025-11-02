import { useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import html2canvas from 'html2canvas'
import './App.css'

const COLOR_PRESETS = [
  { name: 'Classic', fg: '#000000', bg: '#FFFFFF' },
  { name: 'Ocean', fg: '#0066CC', bg: '#E6F3FF' },
  { name: 'Forest', fg: '#228B22', bg: '#F0FFF0' },
  { name: 'Sunset', fg: '#FF4500', bg: '#FFF8DC' },
  { name: 'Midnight', fg: '#FFFFFF', bg: '#1a1a2e' },
  { name: 'Lavender', fg: '#6B46C1', bg: '#F3E8FF' },
]

function App() {
  const [url, setUrl] = useState('')
  const [foregroundColor, setForegroundColor] = useState('#000000')
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF')
  const [qrSize, setQrSize] = useState(300)
  const [errorLevel, setErrorLevel] = useState('H')
  const [error, setError] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)
  const [colorError, setColorError] = useState({ fg: '', bg: '' })
  const qrRef = useRef(null)

  const handleUrlChange = (e) => {
    const value = e.target.value
    setUrl(value)
    setError('')
    
    // Basic URL validation
    if (value && !isValidUrl(value) && !isValidText(value)) {
      setError('Please enter a valid URL or text')
    }
  }

  const isValidUrl = (string) => {
    try {
      // Try to create URL object
      const url = new URL(string)
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch (_) {
      // Check if it starts with common protocols
      return /^(https?:\/\/|www\.)/i.test(string)
    }
  }

  const isValidText = (string) => {
    // Allow any text that's not empty
    return string.trim().length > 0
  }

  const isValidHexColor = (color) => {
    // Check if it's a valid hex color (3, 6, or 8 characters with #)
    const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3}|[A-Fa-f0-9]{8})$/
    return hexPattern.test(color)
  }

  const handleForegroundColorChange = (value) => {
    setForegroundColor(value)
    if (!isValidHexColor(value)) {
      setColorError(prev => ({ ...prev, fg: 'Invalid hex color format' }))
    } else {
      setColorError(prev => ({ ...prev, fg: '' }))
    }
  }

  const handleBackgroundColorChange = (value) => {
    setBackgroundColor(value)
    if (!isValidHexColor(value)) {
      setColorError(prev => ({ ...prev, bg: 'Invalid hex color format' }))
    } else {
      setColorError(prev => ({ ...prev, bg: '' }))
    }
  }

  const normalizeUrl = (input) => {
    if (!input) return ''
    const trimmed = input.trim()
    // If it doesn't start with http:// or https://, add https://
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      // Check if it looks like a domain
      if (/^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]*\.[a-zA-Z]{2,}/.test(trimmed)) {
        return `https://${trimmed}`
      }
    }
    return trimmed
  }

  const handleDownload = async () => {
    if (!url.trim()) {
      setError('Please enter a URL or text first')
      return
    }

    if (!qrRef.current) return

    setIsDownloading(true)
    setError('')

    try {
      // Wait a bit for the QR code to render
      await new Promise(resolve => setTimeout(resolve, 100))
      
      const canvas = await html2canvas(qrRef.current, {
        backgroundColor: backgroundColor,
        scale: 4,
        logging: false,
        useCORS: true,
      })

      const link = document.createElement('a')
      link.download = `qr-code-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      setError('Failed to download QR code. Please try again.')
      console.error('Download error:', err)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleReset = () => {
    setUrl('')
    setForegroundColor('#000000')
    setBackgroundColor('#FFFFFF')
    setQrSize(300)
    setErrorLevel('H')
    setError('')
    setCopySuccess(false)
    setColorError({ fg: '', bg: '' })
  }

  const handlePresetClick = (preset) => {
    setForegroundColor(preset.fg)
    setBackgroundColor(preset.bg)
    setColorError({ fg: '', bg: '' })
  }

  const handleCopyImage = async () => {
    if (!qrRef.current || !url.trim()) return

    setIsDownloading(true)
    setError('')
    setCopySuccess(false)

    try {
      await new Promise(resolve => setTimeout(resolve, 100))
      
      const canvas = await html2canvas(qrRef.current, {
        backgroundColor: backgroundColor,
        scale: 4,
        logging: false,
        useCORS: true,
      })

      canvas.toBlob((blob) => {
        if (blob) {
          navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]).then(() => {
            setCopySuccess(true)
            setTimeout(() => setCopySuccess(false), 2000)
          }).catch(() => {
            setError('Failed to copy to clipboard')
          })
        }
      }, 'image/png')
    } catch (err) {
      setError('Failed to copy QR code. Please try again.')
      console.error('Copy error:', err)
    } finally {
      setIsDownloading(false)
    }
  }

  const displayUrl = normalizeUrl(url)
  const canGenerate = url.trim().length > 0 && !error
  
  // Ensure we always use valid colors for the QR code
  const validForegroundColor = isValidHexColor(foregroundColor) ? foregroundColor : '#000000'
  const validBackgroundColor = isValidHexColor(backgroundColor) ? backgroundColor : '#FFFFFF'

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="title">QR Code Generator</h1>
          <p className="subtitle">Create professional QR codes with custom colors</p>
        </header>

        <div className="main-content">
          <div className="control-panel">
            <div className="input-group">
              <label htmlFor="url-input" className="label">
                Enter URL or Text
              </label>
              <input
                id="url-input"
                type="text"
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="https://example.com or any text"
                value={url}
                onChange={handleUrlChange}
              />
              {error && <p className="error-message">{error}</p>}
            </div>

            <div className="preset-colors">
              <label className="label">Color Presets</label>
              <div className="preset-grid">
                {COLOR_PRESETS.map((preset, index) => (
                  <button
                    key={index}
                    className="preset-btn"
                    onClick={() => handlePresetClick(preset)}
                    title={preset.name}
                    style={{
                      background: `linear-gradient(135deg, ${preset.fg} 50%, ${preset.bg} 50%)`
                    }}
                  >
                    <span className="preset-name">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="color-controls">
              <div className="color-group">
                <label htmlFor="foreground-color" className="label">
                  Foreground Color
                </label>
                <div className="color-input-wrapper">
                  <input
                    id="foreground-color"
                    type="color"
                    className="color-input"
                    value={foregroundColor}
                    onChange={(e) => handleForegroundColorChange(e.target.value)}
                  />
                  <input
                    type="text"
                    className={`color-text-input ${colorError.fg ? 'input-error' : ''}`}
                    value={foregroundColor}
                    onChange={(e) => handleForegroundColorChange(e.target.value)}
                    placeholder="#000000"
                  />
                </div>
                {colorError.fg && <p className="error-message">{colorError.fg}</p>}
              </div>

              <div className="color-group">
                <label htmlFor="background-color" className="label">
                  Background Color
                </label>
                <div className="color-input-wrapper">
                  <input
                    id="background-color"
                    type="color"
                    className="color-input"
                    value={backgroundColor}
                    onChange={(e) => handleBackgroundColorChange(e.target.value)}
                  />
                  <input
                    type="text"
                    className={`color-text-input ${colorError.bg ? 'input-error' : ''}`}
                    value={backgroundColor}
                    onChange={(e) => handleBackgroundColorChange(e.target.value)}
                    placeholder="#FFFFFF"
                  />
                </div>
                {colorError.bg && <p className="error-message">{colorError.bg}</p>}
              </div>
            </div>

            <div className="qr-settings">
              <div className="setting-group">
                <label htmlFor="qr-size" className="label">
                  QR Code Size: {qrSize}px
                </label>
                <input
                  id="qr-size"
                  type="range"
                  min="200"
                  max="500"
                  step="50"
                  value={qrSize}
                  onChange={(e) => setQrSize(Number(e.target.value))}
                  className="slider"
                />
                <div className="slider-labels">
                  <span>200px</span>
                  <span>500px</span>
                </div>
              </div>

              <div className="setting-group">
                <label htmlFor="error-level" className="label">
                  Error Correction Level
                </label>
                <select
                  id="error-level"
                  className="select"
                  value={errorLevel}
                  onChange={(e) => setErrorLevel(e.target.value)}
                >
                  <option value="L">L (Low - ~7%)</option>
                  <option value="M">M (Medium - ~15%)</option>
                  <option value="Q">Q (Quartile - ~25%)</option>
                  <option value="H">H (High - ~30%)</option>
                </select>
              </div>
            </div>

            <div className="button-group">
              <button
                className="btn btn-primary"
                onClick={handleDownload}
                disabled={!canGenerate || isDownloading}
              >
                {isDownloading ? 'Downloading...' : '⬇ Download QR Code'}
              </button>
              <button
                className="btn btn-copy"
                onClick={handleCopyImage}
                disabled={!canGenerate || isDownloading}
              >
                {copySuccess ? '✓ Copied!' : '📋 Copy Image'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={isDownloading}
              >
                🔄 Reset
              </button>
            </div>
          </div>

          <div className="preview-panel">
            <div className="preview-container">
              {canGenerate ? (
                <div
                  ref={qrRef}
                  className="qr-wrapper"
                  style={{ backgroundColor: validBackgroundColor }}
                >
                  <QRCodeSVG
                    value={displayUrl}
                    size={qrSize}
                    level={errorLevel}
                    bgColor={validBackgroundColor}
                    fgColor={validForegroundColor}
                    includeMargin={true}
                  />
                </div>
              ) : (
                <div className="placeholder">
                  <div className="placeholder-icon">📱</div>
                  <p className="placeholder-text">
                    Enter a URL or text above to generate your QR code
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="footer">
          <p>Professional QR Code Generator - Ready to use anywhere</p>
        </footer>
      </div>
    </div>
  )
}

export default App

