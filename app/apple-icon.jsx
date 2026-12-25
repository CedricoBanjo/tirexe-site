// Icône du site sur l'écran d'accueil d'un iPhone ou d'un iPad (et dans les favoris) : l'étoile du logo
// (app/icon.svg, celle des onglets) sur fond blanc, car Apple n'accepte pas la transparence.
import { ImageResponse } from 'next/og'
import fs from 'fs'
import path from 'path'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function Icone() {
  const etoile = fs.readFileSync(path.join(process.cwd(), 'app', 'icon.svg')).toString('base64')
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF' }}>
        <img src={`data:image/svg+xml;base64,${etoile}`} width={132} height={132} alt="" />
      </div>
    ),
    size
  )
}
