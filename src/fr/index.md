---
layout: base.njk
title: "Digital Manager et IA à temps partagé pour PME, Suisse romande"
description: "Votre responsable digital et IA à temps partagé : je conçois, construis et mets en production ce qui fait gagner du temps aux PME romandes. Et Fluance Pro pour les indépendants."
locale: fr
newsletterPopup: false
permalink: /fr/
ogImage: assets/img/miniature-cedricv-accueil.jpg
---

<section id="fond-cedric" class="relative min-h-screen flex items-center justify-end px-6 md:px-12 pt-32 pb-20 overflow-hidden -mt-28" style="min-height: 100vh; background-color: #356DAE;">
  <div class="absolute inset-0 z-0">
    {% image "assets/img/fond-cedric.jpg", "Cédric Vonlanthen au bord du lac", "w-full h-full object-cover object-center md:object-right", "eager", "high", "1280", "960", "100vw" %}
    <!-- Mobile: fond bleu uniforme -->
    <div class="absolute inset-0 bg-[#356DAE]/95 md:hidden"></div>
    <!-- Desktop: dégradé -->
    <div class="hidden md:block absolute inset-0 bg-gradient-to-r from-transparent via-[#4a7cb8]/75 to-[#356DAE]"></div>
  </div>
  <div class="relative z-10 max-w-2xl text-white space-y-8">
    <div class="space-y-4">
      <h1 class="text-4xl md:text-5xl font-semibold leading-tight">
        Votre responsable digital et IA à temps partagé, pour les PME de Suisse romande
      </h1>
      <p class="text-xl md:text-2xl text-white">
        Je conçois, construis et mets en production ce qui fait gagner du temps à votre entreprise. Du diagnostic à la solution qui tourne.
      </p>
    </div>
    <div class="flex flex-col sm:flex-row gap-4">
      <a href="{{ '/digital-manager/' | relativeUrl }}" class="flex-1 rounded-2xl border-2 border-white/70 text-white backdrop-blur-sm px-6 py-4 shadow-lg transition-all duration-200 hover:opacity-90" style="background-color: rgba(255, 255, 255, 0.08);">
        <span class="block text-lg font-semibold">Je dirige une TPE / PME</span>
        <span class="block text-sm font-normal opacity-90 mt-1">Commencer par le Diagnostic Clarté →</span>
        <span class="block text-sm font-normal text-white/90 mt-2">Reprenez le contrôle de votre digital, simplifiez vos outils et utilisez l'IA lorsque c'est pertinent pour gagner en efficacité et faire avancer vos projets.</span>
      </a>
      <a href="{{ '/accompagnement/individuel/' | relativeUrl }}" class="flex-1 rounded-2xl border-2 border-white/70 text-white backdrop-blur-sm px-6 py-4 shadow-lg transition-all duration-200 hover:opacity-90" style="background-color: rgba(255, 255, 255, 0.08);">
        <span class="block text-lg font-semibold">Je suis indépendant / entrepreneur</span>
        <span class="block text-sm font-normal opacity-90 mt-1">Clarifier mon offre et développer mon activité →</span>
        <span class="block text-sm font-normal text-white/90 mt-2">Retrouvez de la clarté dans votre positionnement, votre offre et votre stratégie pour développer une activité qui vous correspond.</span>
      </a>
    </div>
  </div>
</section>

<section class="max-w-6xl mx-auto px-6 md:px-12 py-16">
  <div class="max-w-4xl space-y-4">
    <h2 class="text-3xl md:text-4xl font-semibold text-[#0f172a]">Pour les PME : de l'idée à la solution qui tourne</h2>
    <p class="text-lg md:text-xl text-[#0f172a]/75">
      La plupart des PME ont déjà testé l'IA. Peu l'ont intégrée dans leurs processus : les essais restent individuels, et les prototypes ne passent pas en production.
    </p>
    <p class="text-lg md:text-xl text-[#0f172a]/75">
      Je fais le lien entre vos enjeux métier et la technologie : <strong>je comprends le problème, je conçois la solution, je la construis et je la mets en production</strong>, avec un résultat mesuré à la fin.
    </p>
    <p class="text-lg md:text-xl text-[#0f172a]/75">
      Avec la rigueur de 10 ans d'ingénierie dans l'industrie, sur des projets pour des centrales électriques et des banques.
    </p>
    <p>
      <a href="{{ '/digital-manager/' | relativeUrl }}" class="inline-flex items-center gap-2 border-2 border-[#0A6BCE] text-[#0A6BCE] rounded-full px-6 py-2 font-semibold">Digital Manager à temps partagé <span>→</span></a>
    </p>
  </div>
</section>

<section class="max-w-6xl mx-auto px-6 md:px-12 py-16 grid md:grid-cols-[2fr_1fr] gap-8 items-center">
  <div class="text-left space-y-4">
    <h2 class="text-3xl md:text-4xl font-semibold text-[#0f172a]">Pour les indépendants : Fluance Pro</h2>
    <p class="text-lg md:text-xl text-[#0f172a]/75">
      Fluance Pro est un accompagnement individuel pour indépendants, entrepreneurs et dirigeants de TPE/PME.
    </p>
    <p class="text-lg md:text-xl text-[#0f172a]/75">
      Il t'aide à <strong>simplifier ton activité, retrouver du focus et travailler avec plus de fluidité</strong>, sans perdre de vue ce qui compte vraiment pour toi.
    </p>
    <p class="text-lg md:text-xl text-[#0f172a]/75">
      Parce que ton activité peut évoluer sans devenir plus complexe.
    </p>
    <p>
      <a href="{{ '/accompagnement/individuel/' | relativeUrl }}" class="inline-flex items-center gap-2 border-2 border-[#0A6BCE] text-[#0A6BCE] rounded-full px-6 py-2 font-semibold">Accompagnement Fluance Pro <span>→</span></a>
    </p>
  </div>
  <a href="{{ '/a-propos/approche-fluance/' | relativeUrl }}" class="section-card overflow-hidden block mx-auto" style="width: min(100%, 20rem); box-sizing: border-box;">
    <div class="img-square">
      {% image "assets/img/schema-fluance-pro.webp", "Schéma Fluance Pro", "w-full h-full object-cover object-center", "lazy", "", "", "", "100vw" %}
    </div>
  </a>
</section>

<section class="max-w-6xl mx-auto px-6 md:px-12 py-16">
  <div class="max-w-4xl space-y-4">
    <h3 class="text-2xl md:text-3xl font-semibold text-[#0f172a]">Une activité qui fonctionne, sans t'épuiser</h3>
    <p class="text-lg text-[#0f172a]/75">
      Tu t'es lancé·e pour exercer ton métier à ta manière, créer de la valeur et avoir davantage de liberté.
    </p>
    <p class="text-lg text-[#0f172a]/75">
      Mais avec le temps, ton activité peut devenir plus complexe : trop d'opérationnel, trop d'outils, trop de décisions, trop d'urgences… et pas assez de temps pour ce qui compte vraiment.
    </p>
    <p class="text-lg text-[#0f172a]/75">
      Fluance Pro t'aide à prendre du recul, identifier ce qui bloque et remettre ton énergie au bon endroit.
    </p>
    <p class="text-lg text-[#0f172a]/75">
      L'objectif n'est pas de faire plus.
    </p>
    <p class="text-lg text-[#0f172a]/75">
      <strong>C'est de faire mieux, avec une activité plus simple, plus claire et plus adaptée à ta réalité.</strong>
    </p>
  </div>
</section>

<section class="max-w-6xl mx-auto px-6 md:px-12 py-16">
  <div class="max-w-4xl space-y-4">
    <h3 class="text-2xl md:text-3xl font-semibold text-[#0f172a]">Une activité qui te correspond vraiment</h3>
    <p class="text-lg text-[#0f172a]/75">
      Ton activité a peut-être évolué au fil des opportunités, des clients et des contraintes.
    </p>
    <p class="text-lg text-[#0f172a]/75">
      Ce qui fonctionnait hier ne correspond plus forcément à ce dont tu as besoin aujourd'hui.
    </p>
    <p class="text-lg text-[#0f172a]/75">
      Nous travaillons sur les éléments qui structurent ton activité : <strong>ton positionnement, ton offre, tes priorités, ton organisation et tes systèmes</strong>.
    </p>
    <p class="text-lg text-[#0f172a]/75">
      L'objectif : construire un modèle d'affaires cohérent avec ce que tu veux créer et avec la manière dont tu veux vivre et travailler.
    </p>
  </div>
</section>

<section class="max-w-6xl mx-auto px-6 md:px-12 pt-8 pb-4 space-y-12">
  <div class="text-center space-y-4">
    <h3 class="text-2xl md:text-3xl font-semibold text-[#0f172a]">Une approche en 3 axes</h3>
  </div>
  <div class="section-card overflow-hidden mx-auto max-w-3xl">
    {% image "assets/img/approche-3-axes.webp", "Approche unique en 3 axes pour une activité rayonnante", "w-full h-auto object-contain", "lazy", "", "980", "479" %}
  </div>
  <div class="grid md:grid-cols-3 gap-8">
    <div class="section-card">
      <p class="text-2xl font-semibold text-[#0A6BCE]">1. Unicité</p>
      <p class="mt-3 text-lg text-[#0f172a]/75">Clarifier ce qui te rend unique, ton positionnement et ton offre phare pour mieux les communiquer.</p>
    </div>
    <div class="section-card">
      <p class="text-2xl font-semibold text-[#0A6BCE]">2. Focus</p>
      <p class="mt-3 text-lg text-[#0f172a]/75">Identifier ce qui a réellement de l'impact pour concentrer ton temps et ton énergie sur l'essentiel.</p>
    </div>
    <div class="section-card">
      <p class="text-2xl font-semibold text-[#0A6BCE]">3. Simplicité</p>
      <p class="mt-3 text-lg text-[#0f172a]/75">Alléger tes outils, systèmes et processus pour gagner du temps sans ajouter de complexité.</p>
    </div>
  </div>
  <div class="text-center space-y-2">
    <p class="text-xl md:text-2xl font-semibold text-[#0A6BCE]">Unicité. Focus. Simplicité.</p>
    <p class="text-lg text-[#0f172a]/75">Trois leviers pour construire une activité plus claire, plus simple et plus fluide.</p>
  </div>
</section>

<section class="max-w-6xl mx-auto px-6 md:px-12 pb-8">
  <div class="section-card p-8 md:p-10 bg-[#0A6BCE]/5 border-l-4 border-[#0A6BCE] rounded-r-lg space-y-3">
    <h2 class="text-2xl md:text-3xl font-semibold text-[#0A6BCE]">Un site web à créer ou à refaire ?</h2>
    <p class="text-lg text-[#0f172a]/80">
      Pour les indépendants et PME, je conçois des <strong>sites qui disent clairement ce que vous faites</strong>, qui vous appartiennent et que vous <strong>mettez à jour à la voix</strong>. Prêts en 1 semaine pour les projets éligibles.
    </p>
    <p>
      <a href="{{ '/fr/site-web-rapide/' | relativeUrl }}" class="inline-flex items-center gap-2 border-2 border-[#0A6BCE] text-[#0A6BCE] rounded-full px-6 py-2 font-semibold">Un site clair, à vous <span>→</span></a>
    </p>
  </div>
</section>

<section class="max-w-6xl mx-auto px-6 md:px-12 pt-8 pb-16">
  <div class="text-center space-y-4 mb-12">
    <h2 class="text-3xl font-semibold text-[#0A6BCE]">Envie de retrouver du temps et du focus ?</h2>
  </div>
  <div class="flex flex-col sm:flex-row gap-4 justify-center mb-12 mt-12">
    <a href="{{ '/digital-manager/' | relativeUrl }}" class="btn-primary text-[#0f172a] bg-[#ffce2d] hover:bg-[#ffd84d] text-center flex flex-col">
      <span>Je dirige une TPE/PME →</span>
      <span class="text-sm font-normal opacity-90">Commencer par le Diagnostic Clarté</span>
    </a>
    <a href="{{ '/accompagnement/individuel/' | relativeUrl }}" class="btn-primary text-[#0f172a] bg-[#ffce2d] hover:bg-[#ffd84d] text-center flex flex-col">
      <span>Je suis indépendant / entrepreneur →</span>
      <span class="text-sm font-normal opacity-90">Clarifier mon offre et développer mon activité</span>
    </a>
  </div>

  <!-- Témoignages clients -->
  <div class="text-center space-y-4 mb-8">
    <h2 class="text-3xl font-semibold text-[#0A6BCE]">Ce qu'ils en disent</h2>
  </div>
  {% include "testimonials.njk" %}

  <div class="text-center space-y-4 mb-8 mt-28">
    <h2 class="text-3xl font-semibold text-[#0A6BCE]">Tu veux retrouver plus de clarté, de focus et de fluidité ?</h2>
    <p class="text-lg text-[#0f172a]/75 max-w-3xl mx-auto">
      Que tu sois indépendant, entrepreneur ou dirigeant de TPE/PME, l'accompagnement s'adapte à ta réalité et aux enjeux de ton activité.
    </p>
  </div>
  <div class="flex flex-col sm:flex-row gap-4 justify-center mt-12">
    <a href="{{ '/digital-manager/' | relativeUrl }}" class="btn-primary text-[#0f172a] bg-[#ffce2d] hover:bg-[#ffd84d] text-center flex flex-col">
      <span>Je dirige une TPE/PME →</span>
      <span class="text-sm font-normal opacity-90">Commencer par le Diagnostic Clarté</span>
    </a>
    <a href="{{ '/accompagnement/individuel/' | relativeUrl }}" class="btn-primary text-[#0f172a] bg-[#ffce2d] hover:bg-[#ffd84d] text-center flex flex-col">
      <span>Je suis indépendant / entrepreneur →</span>
      <span class="text-sm font-normal opacity-90">Clarifier mon offre et développer mon activité</span>
    </a>
  </div>
</section>
