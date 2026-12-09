<script setup>
// Stranica recepcije: evidencija člana (F16), izdavanje bodova (F1) i označavanje preuzimanja (F13).
// Stranica nije skrivena po ulogama: ovlasti provjerava ugovor, pa račun bez ovlasti
// dobiva poruku greške iz ugovora (npr. "Samo vlasnik ili administrator smiju izdavati bodove").
import { ref } from 'vue'
import { useWalletStore } from '@/stores/wallet'

const wallet = useWalletStore()

const adresaEvidencija = ref('')
const adresaBodovi = ref('')
const kod = ref('')
const adresaPreuzimanje = ref('')

function evidentiraj() {
  wallet.posalji(() => wallet.token().registerMember(adresaEvidencija.value), 'Evidencija clana')
}

function izdajBodove() {
  wallet.posalji(() => wallet.token().issuePoints(adresaBodovi.value), 'Izdavanje 10 bodova')
}

function oznaciPreuzimanje() {
  wallet.posalji(
    () => wallet.modul().markCollected(kod.value, adresaPreuzimanje.value),
    'Oznaceno preuzimanje nagrade',
  )
}
</script>

<template>
  <h2>Recepcija</h2>
  <p v-if="!wallet.adresa">Prvo spoji MetaMask.</p>

  <template v-else>
    <section>
      <h3>Evidentiraj clana</h3>
      <input v-model="adresaEvidencija" placeholder="Adresa clana (0x...)" size="44" />
      <button @click="evidentiraj">Evidentiraj</button>
    </section>

    <section>
      <h3>Izdaj 10 bodova za dolazak</h3>
      <input v-model="adresaBodovi" placeholder="Adresa clana (0x...)" size="44" />
      <button @click="izdajBodove">Izdaj bodove</button>
    </section>

    <section>
      <h3>Oznaci preuzimanje nagrade</h3>
      <input v-model="kod" placeholder="Kod kupnje" size="10" />
      <input v-model="adresaPreuzimanje" placeholder="Adresa clana (0x...)" size="44" />
      <button @click="oznaciPreuzimanje">Oznaci preuzeto</button>
    </section>
  </template>
</template>
