<script setup>
// Stranica vlasnika: dodavanje nagrade (F6) i dodavanje administratora (F4).
// Ovlast provjerava ugovor: za ostale račune pada s "Samo vlasnik smije obaviti ovu radnju".
import { ref } from 'vue'
import { useWalletStore } from '@/stores/wallet'

const wallet = useWalletStore()

const naziv = ref('')
const cijena = ref('')
const zaliha = ref('')
const clanarina = ref(false)
const adresaAdmina = ref('')

function dodajNagradu() {
  wallet.posalji(
    () => wallet.modul().addReward(naziv.value, cijena.value, zaliha.value, clanarina.value),
    'Dodana nagrada',
  )
}

function dodajAdmina() {
  wallet.posalji(() => wallet.token().addAdmin(adresaAdmina.value), 'Dodan administrator')
}
</script>

<template>
  <h2>Vlasnik</h2>
  <p v-if="!wallet.adresa">Prvo spoji MetaMask.</p>

  <template v-else>
    <section>
      <h3>Dodaj nagradu</h3>
      <input v-model="naziv" placeholder="Naziv" />
      <input v-model="cijena" placeholder="Cijena (JCN)" size="10" />
      <input v-model="zaliha" placeholder="Zaliha" size="8" />
      <label><input v-model="clanarina" type="checkbox" /> besplatna clanarina</label>
      <div><button @click="dodajNagradu">Dodaj nagradu</button></div>
    </section>

    <section>
      <h3>Dodaj administratora</h3>
      <input v-model="adresaAdmina" placeholder="Adresa (0x...)" size="44" />
      <button @click="dodajAdmina">Dodaj</button>
    </section>
  </template>
</template>
