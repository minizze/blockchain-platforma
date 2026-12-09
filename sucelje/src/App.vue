<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { useWalletStore } from '@/stores/wallet'

const wallet = useWalletStore()
</script>

<template>
  <header>
    <h1>GymPoints</h1>
    <p class="podnaslov">Bodovi vjernosti teretane "Samo Jako" (token Jacina, JCN)</p>

    <button v-if="!wallet.adresa" @click="wallet.spoji">Spoji MetaMask</button>
    <table v-else class="novcanik">
      <tr><th>Adresa</th><td><code>{{ wallet.adresa }}</code></td></tr>
      <tr><th>Uloga</th><td>{{ wallet.uloga }}</td></tr>
      <tr><th>Saldo</th><td>{{ wallet.saldo }} JCN</td></tr>
    </table>

    <nav>
      <RouterLink to="/">Clan</RouterLink>
      <RouterLink to="/recepcija">Recepcija</RouterLink>
      <RouterLink to="/vlasnik">Vlasnik</RouterLink>
    </nav>
  </header>

  <p v-if="wallet.greska" class="greska">
    Greska: {{ wallet.greska }}
    <button @click="wallet.ocistiGresku">x</button>
  </p>
  <p v-if="wallet.uspjeh" class="uspjeh">
    {{ wallet.uspjeh.tekst }}
    (<a :href="`https://sepolia.etherscan.io/tx/${wallet.uspjeh.hash}`" target="_blank">transakcija na Etherscanu</a>)
  </p>

  <main>
    <RouterView />
  </main>
</template>

<style>
body {
  font-family: system-ui, sans-serif;
  max-width: 760px;
  margin: 2rem auto;
  padding: 0 1rem;
  color: #222;
}
h1 {
  margin-bottom: 0;
}
.podnaslov {
  margin-top: 0.25rem;
  color: #666;
}
button {
  padding: 0.4rem 0.9rem;
  cursor: pointer;
}
input {
  padding: 0.35rem;
  margin: 0.2rem 0.4rem 0.2rem 0;
}
table {
  border-collapse: collapse;
}
th,
td {
  text-align: left;
  padding: 0.3rem 0.8rem 0.3rem 0;
}
nav {
  margin: 1.2rem 0;
  display: flex;
  gap: 1rem;
}
nav a.router-link-exact-active {
  font-weight: bold;
}
.greska {
  background: #fde8e8;
  border: 1px solid #e0a0a0;
  color: #8a1f1f;
  padding: 0.6rem 0.8rem;
}
.uspjeh {
  background: #e6f6e6;
  border: 1px solid #9fcf9f;
  color: #1f5f1f;
  padding: 0.6rem 0.8rem;
}
section {
  border-top: 1px solid #ddd;
  padding: 0.5rem 0 1rem;
}
</style>
