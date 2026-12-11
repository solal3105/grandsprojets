<template>
  <div>
    <AccueilOuverture />
    <BanniereTrophee :suite="{ to: '/chantiers', libelle: 'Découvrir Chantiers' }" />
    <BandeauPreuves />
    <SuiteModules />
    <ModulesOnglets />
    <PresseSection />
    <AchatPublic />
    <DemoChoice />
    <ContactBlock />
  </div>
</template>

<script setup>
import AccueilOuverture from '../sections/AccueilOuverture.vue'
import BanniereTrophee from '../components/BanniereTrophee.vue'
import BandeauPreuves from '../sections/BandeauPreuves.vue'
import SuiteModules from '../sections/SuiteModules.vue'
import ModulesOnglets from '../sections/ModulesOnglets.vue'
import PresseSection from '../sections/PresseSection.vue'
import AchatPublic from '../sections/AchatPublic.vue'
import DemoChoice from '../components/DemoChoice.vue'
import ContactBlock from '../components/ContactBlock.vue'
</script>
