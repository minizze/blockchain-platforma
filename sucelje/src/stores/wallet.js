// Pinia store za novčanik: spajanje na MetaMask, uloga i saldo spojene adrese
// te zajednička poruka greške za cijelo sučelje (po primjeru iz docs/UPUTE.md).
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { BrowserProvider, Contract } from 'ethers'
import { TOKEN_ADRESA, TOKEN_ABI, MODUL_ADRESA, MODUL_ABI } from '@/contracts'

// chainId mreže Sepolia
const SEPOLIA = 11155111n

export const useWalletStore = defineStore('wallet', () => {
  const adresa = ref('')
  const greska = ref('')
  const uloga = ref('') // npr. "Vlasnik", "Administrator, clan", "Clan", "Bez uloge"
  const saldo = ref('') // saldo JCN kao tekst (bigint -> toString)
  const uspjeh = ref(null) // { tekst, hash } zadnje uspješne transakcije
  let signer = null
  let slusaciPostavljeni = false

  // Spaja MetaMask: traži račun, provjerava mrežu Sepolia i čita ulogu i saldo.
  async function spoji() {
    greska.value = ''
    try {
      if (!window.ethereum) throw new Error('MetaMask nije instaliran u ovom pregledniku')
      const provider = new BrowserProvider(window.ethereum)
      await provider.send('eth_requestAccounts', [])
      const mreza = await provider.getNetwork()
      if (mreza.chainId !== SEPOLIA) throw new Error('Prebaci MetaMask na mrezu Sepolia')
      signer = await provider.getSigner()
      adresa.value = await signer.getAddress()
      postaviSlusace()
      await osvjezi()
    } catch (e) {
      postaviGresku(e)
    }
  }

  // Ponovno čita ulogu i saldo spojene adrese iz tokena (F15: owner, isAdmin, isMember, balanceOf).
  async function osvjezi() {
    if (!signer) return
    const t = token()
    const [vlasnik, jeAdmin, jeClan, stanje] = await Promise.all([
      t.owner(),
      t.isAdmin(adresa.value),
      t.isMember(adresa.value),
      t.balanceOf(adresa.value),
    ])
    const uloge = []
    if (vlasnik.toLowerCase() === adresa.value.toLowerCase()) uloge.push('Vlasnik')
    if (jeAdmin) uloge.push('Administrator')
    if (jeClan) uloge.push('Clan')
    uloga.value = uloge.length ? uloge.join(', ') : 'Bez uloge'
    saldo.value = stanje.toString()
  }

  // Kad korisnik u MetaMasku promijeni račun, ponovno se spajamo s novim računom;
  // kad promijeni mrežu, stranica se ponovno učitava (preporuka MetaMaska).
  function postaviSlusace() {
    if (slusaciPostavljeni) return
    window.ethereum.on('accountsChanged', () => spoji())
    window.ethereum.on('chainChanged', () => window.location.reload())
    slusaciPostavljeni = true
  }

  // Poruka iz require/revert u ugovoru dolazi u e.reason; inače kraća ili puna poruka ethersa.
  function postaviGresku(e) {
    greska.value = e.reason || e.shortMessage || e.message
  }

  function ocistiGresku() {
    greska.value = ''
  }

  // Šalje transakciju (pisanje): poziv je funkcija koja vraća tx, npr. () => token().issuePoints(a).
  // Čeka potvrdu, prikazuje poruku uspjeha s hashom i osvježava ulogu i saldo.
  // Ako ugovor odbije transakciju, poruka iz require se prikazuje kao greška; vraća null.
  async function posalji(poziv, opis) {
    greska.value = ''
    uspjeh.value = null
    try {
      const tx = await poziv()
      uspjeh.value = { tekst: `${opis}: ceka se potvrda...`, hash: tx.hash }
      const potvrda = await tx.wait()
      uspjeh.value = { tekst: `${opis}: potvrdjeno`, hash: tx.hash }
      await osvjezi()
      return potvrda
    } catch (e) {
      uspjeh.value = null
      postaviGresku(e)
      return null
    }
  }

  // Ugovori spojeni s potpisnikom: čitanje ne traži potpis, pisanje traži potvrdu u MetaMasku.
  function token() {
    return new Contract(TOKEN_ADRESA, TOKEN_ABI, signer)
  }

  function modul() {
    return new Contract(MODUL_ADRESA, MODUL_ABI, signer)
  }

  return {
    adresa,
    greska,
    uloga,
    saldo,
    uspjeh,
    spoji,
    osvjezi,
    postaviGresku,
    ocistiGresku,
    posalji,
    token,
    modul,
  }
})
