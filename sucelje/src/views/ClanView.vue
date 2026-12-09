<script setup>
// Stranica člana: popis nagrada (F15), zamjena bodova za nagradu (F12) i provjera kupnje po kodu (F15).
import { ref, watch } from 'vue'
import { useWalletStore } from '@/stores/wallet'

const wallet = useWalletStore()

const nagrade = ref([])
const zadnjiKod = ref('')
const kodZaProvjeru = ref('')
const kupnja = ref(null)

// Redoslijed kao u enumu PurchaseStatus { Bought, Collected, Expired }.
const STATUS = ['kupljena', 'preuzeta', 'istekla']

function datum(sekunde) {
  return new Date(Number(sekunde) * 1000).toLocaleString('hr-HR')
}

// Čita sve nagrade: rewardCount() pa getReward(id) za id od 0 do broj - 1.
async function ucitajNagrade() {
  try {
    const m = wallet.modul()
    const broj = await m.rewardCount()
    const lista = []
    for (let id = 0n; id < broj; id++) {
      const n = await m.getReward(id)
      lista.push({
        id,
        naziv: n.name,
        cijena: n.price.toString(),
        zaliha: n.stock.toString(),
        aktivna: n.active,
        clanarina: n.isMembership,
      })
    }
    nagrade.value = lista
  } catch (e) {
    wallet.postaviGresku(e)
  }
}

// Zamjena (F12): kod kupnje čitamo iz događaja RewardRedeemed u potvrdi transakcije.
async function zamijeni(id) {
  zadnjiKod.value = ''
  const potvrda = await wallet.posalji(() => wallet.modul().redeem(id), 'Zamjena bodova za nagradu')
  if (!potvrda) return
  const m = wallet.modul()
  for (const log of potvrda.logs) {
    const dogadaj = m.interface.parseLog(log) // vraća null za događaje tokena (npr. Transfer)
    if (dogadaj?.name === 'RewardRedeemed') zadnjiKod.value = dogadaj.args.code.toString()
  }
  await ucitajNagrade()
}

// Provjera kupnje (getPurchase); za nepostojeći kod ugovor javlja "Kod ne postoji".
async function provjeriKupnju() {
  kupnja.value = null
  wallet.ocistiGresku()
  try {
    const p = await wallet.modul().getPurchase(kodZaProvjeru.value)
    kupnja.value = {
      clan: p.member,
      nagrada: p.rewardId.toString(),
      cijena: p.pricePaid.toString(),
      kupljeno: datum(p.purchasedAt),
      istice: datum(p.expiresAt),
      status: STATUS[Number(p.status)],
    }
  } catch (e) {
    wallet.postaviGresku(e)
  }
}

// Nagrade se učitavaju kad se novčanik spoji i kad se promijeni račun.
watch(
  () => wallet.adresa,
  (adresa) => {
    if (adresa) ucitajNagrade()
  },
  { immediate: true },
)
</script>

<template>
  <h2>Clan</h2>
  <p v-if="!wallet.adresa">Prvo spoji MetaMask.</p>

  <template v-else>
    <section>
      <h3>Nagrade</h3>
      <p v-if="!nagrade.length">Jos nema nagrada.</p>
      <table v-else>
        <tr>
          <th>ID</th>
          <th>Naziv</th>
          <th>Cijena</th>
          <th>Zaliha</th>
          <th>Aktivna</th>
          <th>Clanarina</th>
          <th></th>
        </tr>
        <tr v-for="n in nagrade" :key="n.id">
          <td>{{ n.id }}</td>
          <td>{{ n.naziv }}</td>
          <td>{{ n.cijena }} JCN</td>
          <td>{{ n.zaliha }}</td>
          <td>{{ n.aktivna ? 'da' : 'ne' }}</td>
          <td>{{ n.clanarina ? 'da' : 'ne' }}</td>
          <td><button @click="zamijeni(n.id)">Zamijeni</button></td>
        </tr>
      </table>
      <p v-if="zadnjiKod" class="uspjeh">
        Kod kupnje: <strong>{{ zadnjiKod }}</strong> (pokazi ga na recepciji)
      </p>
    </section>

    <section>
      <h3>Provjera kupnje</h3>
      <input v-model="kodZaProvjeru" placeholder="Kod kupnje" />
      <button @click="provjeriKupnju">Provjeri</button>
      <table v-if="kupnja">
        <tr><th>Clan</th><td><code>{{ kupnja.clan }}</code></td></tr>
        <tr><th>Nagrada (ID)</th><td>{{ kupnja.nagrada }}</td></tr>
        <tr><th>Placeno</th><td>{{ kupnja.cijena }} JCN</td></tr>
        <tr><th>Kupljeno</th><td>{{ kupnja.kupljeno }}</td></tr>
        <tr><th>Istice</th><td>{{ kupnja.istice }}</td></tr>
        <tr><th>Status</th><td>{{ kupnja.status }}</td></tr>
      </table>
    </section>
  </template>
</template>
