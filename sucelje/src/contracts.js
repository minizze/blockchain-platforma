// Adrese i ABI ugovora objavljenih na Sepoliji (vidi README.md u korijenu repozitorija).
// ABI je kopiran iz Hardhatove mape artifacts/ (npx hardhat compile).
import TOKEN_ABI from './abi/GymPoints.json'
import MODUL_ABI from './abi/GymPointsModul.json'

export const TOKEN_ADRESA = '0x5dE9B5b27E738da83fa5c89b52a75b4a56BC23e8'
export const MODUL_ADRESA = '0xC8131892208268F821A15A44DBB9f6109587D00B'

export { TOKEN_ABI, MODUL_ABI }
