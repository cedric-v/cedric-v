---
layout: base.njk
title: Formules d'Accompagnement - Fluance Pro
description: "Choisis l'accompagnement individuel adapté à tes besoins : Focus SOS, Croissance ou Immersion."
locale: fr
newsletterPopup: false
permalink: /accompagnement/formules/
---

<section class="max-w-7xl mx-auto px-4 md:px-6 lg:px-12 py-16 space-y-12">
  <header class="text-center space-y-6">
    <h1 class="text-4xl md:text-5xl font-semibold text-[#0A6BCE]">
      Choisis l'accompagnement individuel adapté à tes besoins
    </h1>
    <p class="text-xl text-[#0f172a]/80">
      Fluance Pro<br>
      Focus SOS / Croissance / Immersion
    </p>
  </header>

  <div class="flex flex-col md:flex-row gap-4 md:gap-6">
    <!-- Focus SOS -->
    <div class="section-card p-5 md:p-6 bg-white flex flex-col flex-1 rounded-xl">
      <div class="text-center mb-6">
        <h2 class="text-2xl font-semibold text-[#0A6BCE] mb-2">Focus SOS</h2>
        <p class="text-lg text-[#0f172a]/80 mb-4">Pour un besoin urgent et précis</p>
        <div class="text-center py-4 border-t border-b border-[#0A6BCE]/20">
          <div class="text-3xl md:text-4xl font-bold text-[#0A6BCE] mb-1">300 CHF</div>
          <p class="text-sm text-[#0f172a]/60">ou équivalent €</p>
        </div>
      </div>
      
      <div class="space-y-4 mb-6">
        <div class="border-l-4 border-[#0A6BCE] pl-4">
          <h3 class="font-semibold text-[#0A6BCE] mb-2">Ce que tu reçois :</h3>
          <ul class="space-y-2 text-[#0f172a]/80 text-sm">
            <li>• 1 session de coaching-consulting-mentoring (60 min)</li>
            <li>• Accès à la rediffusion</li>
          </ul>
        </div>
        
        <div class="border-l-4 border-[#ffce2d] pl-4">
          <h3 class="font-semibold text-[#0A6BCE] mb-2">Idéal pour :</h3>
          <ul class="space-y-2 text-[#0f172a]/80 text-sm">
            <li>• Résoudre un problème précis et urgent</li>
            <li>• Obtenir des conseils ciblés rapidement</li>
            <li>• Clarifier une situation bloquante</li>
          </ul>
        </div>
      </div>

      <div class="pt-6 mt-auto space-y-3">
        <p class="text-center text-sm font-semibold text-[#0f172a]/70">Régler en ligne par carte bancaire (via Stripe)</p>
        <button onclick="window.CedricVPayment && window.CedricVPayment.redirectToStripe('focus-sos', 'fr', event, 'unique')" class="btn-primary inline-flex items-center gap-2 w-full justify-center">
          Payer 300 CHF
        </button>
        <button onclick="window.CedricVPayment && window.CedricVPayment.redirectToStripe('focus-sos', 'fr', event, '3x')" class="inline-flex items-center gap-2 w-full justify-center border-2 border-[#0A6BCE] text-[#0A6BCE] rounded-full px-5 py-3 font-semibold hover:bg-[#0A6BCE]/5">
          Payer en 3 × 100 CHF
        </button>
        <a href="{{ '/contact/?facture=focus-sos' | relativeUrl }}" class="block text-center text-sm text-[#0A6BCE] underline">Je préfère recevoir une facture</a>
        <a href="https://cal.com/cedricv/session" target="_blank" rel="noopener noreferrer" class="block text-center text-sm text-[#0A6BCE] underline">Ou m'appeler pour clarifier mon besoin (gratuit)</a>
      </div>
    </div>

    <!-- Croissance -->
    <div class="section-card p-5 md:p-6 bg-white border-2 border-[#0A6BCE] flex flex-col flex-1 relative rounded-xl">
      <div class="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
        <div class="bg-[#0A6BCE] text-white px-4 py-1 rounded-full text-sm font-semibold">Populaire</div>
      </div>
      <div class="text-center mb-6">
        <h2 class="text-2xl font-semibold text-[#0A6BCE] mb-2">Croissance</h2>
        <p class="text-lg text-[#0f172a]/80 mb-4">Pour développer ton activité sereinement</p>
        <div class="text-center py-4 border-t border-b border-[#0A6BCE]/20">
          <div class="text-2xl md:text-3xl font-bold text-[#0A6BCE] mb-2">
            <div>875 CHF</div>
            <div class="text-lg font-normal text-gray-600 mt-1">ou équivalent € HT</div>
            <div class="text-sm font-normal text-gray-600 mt-2">en 1 fois</div>
          </div>
          <div class="text-lg font-semibold text-[#0A6BCE] mt-3 pt-3 border-t border-[#0A6BCE]/20">
            <div>299 CHF</div>
            <div class="text-sm font-normal text-gray-600 mt-1">ou équivalent € HT</div>
            <div class="text-sm font-normal text-gray-600 mt-1">en 3 fois</div>
          </div>
        </div>
      </div>
      
      <div class="space-y-4 mb-6">
        <div class="border-l-4 border-[#0A6BCE] pl-4">
          <h3 class="font-semibold text-[#0A6BCE] mb-2">Ce que tu reçois :</h3>
          <ul class="space-y-2 text-[#0f172a]/80 text-sm">
            <li>• 3 sessions de coaching-consulting-mentoring (première session : 1h30 pour l'audit, puis 60 min chacune)</li>
            <li>• Accès aux rediffusions</li>
            <li>• Support par WhatsApp entre les sessions</li>
            <li>• Plan d'action personnalisé</li>
            <li>• Suivi sur 2-3 mois</li>
          </ul>
        </div>
        
        <div class="border-l-4 border-[#ffce2d] pl-4">
          <h3 class="font-semibold text-[#0A6BCE] mb-2">Idéal pour :</h3>
          <ul class="space-y-2 text-[#0f172a]/80 text-sm">
            <li>• Structurer ton activité</li>
            <li>• Mettre en place des systèmes efficaces</li>
            <li>• Développer un flux régulier de clients</li>
            <li>• Augmenter ta rentabilité</li>
          </ul>
        </div>
      </div>

      <div class="pt-6 mt-auto space-y-3">
        <p class="text-center text-sm font-semibold text-[#0f172a]/70">Régler en ligne par carte bancaire (via Stripe)</p>
        <button onclick="window.CedricVPayment && window.CedricVPayment.redirectToStripe('croissance', 'fr', event, 'unique')" class="btn-primary inline-flex items-center gap-2 w-full justify-center">
          Payer 875 CHF
        </button>
        <button onclick="window.CedricVPayment && window.CedricVPayment.redirectToStripe('croissance', 'fr', event, '3x')" class="inline-flex items-center gap-2 w-full justify-center border-2 border-[#0A6BCE] text-[#0A6BCE] rounded-full px-5 py-3 font-semibold hover:bg-[#0A6BCE]/5">
          Payer en 3 × 299 CHF
        </button>
        <a href="{{ '/contact/?facture=croissance' | relativeUrl }}" class="block text-center text-sm text-[#0A6BCE] underline">Je préfère recevoir une facture</a>
        <a href="https://cal.com/cedricv/session" target="_blank" rel="noopener noreferrer" class="block text-center text-sm text-[#0A6BCE] underline">Ou m'appeler pour clarifier mon besoin (gratuit)</a>
      </div>
    </div>

    <!-- Immersion -->
    <div class="section-card p-5 md:p-6 bg-white flex flex-col flex-1 rounded-xl">
      <div class="text-center mb-6">
        <h2 class="text-2xl font-semibold text-[#0A6BCE] mb-2">Immersion</h2>
        <p class="text-lg text-[#0f172a]/80 mb-4">Accompagnement intensif et complet</p>
        <div class="text-center py-4 border-t border-b border-[#0A6BCE]/20">
          <div class="text-2xl md:text-3xl font-bold text-[#0A6BCE] mb-2">
            <div>2500 CHF</div>
            <div class="text-lg font-normal text-gray-600 mt-1">ou équivalent € HT</div>
            <div class="text-sm font-normal text-gray-600 mt-2">en 1 fois</div>
          </div>
          <div class="text-lg font-semibold text-[#0A6BCE] mt-3 pt-3 border-t border-[#0A6BCE]/20">
            <div>850 CHF</div>
            <div class="text-sm font-normal text-gray-600 mt-1">ou équivalent € HT</div>
            <div class="text-sm font-normal text-gray-600 mt-1">en 3 fois</div>
          </div>
        </div>
      </div>
      
      <div class="space-y-4 mb-6">
        <div class="border-l-4 border-[#0A6BCE] pl-4">
          <h3 class="font-semibold text-[#0A6BCE] mb-2">Ce que tu reçois :</h3>
          <ul class="space-y-2 text-[#0f172a]/80 text-sm">
            <li>• 7 sessions de coaching-consulting-mentoring (première session : 1h30 pour l'audit, puis 60 min chacune)</li>
            <li>• Accès aux rediffusions</li>
            <li>• Support prioritaire par WhatsApp</li>
            <li>• Plan d'action détaillé et suivi régulier</li>
            <li>• <strong>Implication renforcée</strong> de ma part dans le suivi de l'évolution de ton activité</li>
            <li>• Accompagnement sur 4-6 mois</li>
            <li>• Révision de ta stratégie globale</li>
          </ul>
        </div>
        
        <div class="border-l-4 border-[#ffce2d] pl-4">
          <h3 class="font-semibold text-[#0A6BCE] mb-2">Idéal pour :</h3>
          <ul class="space-y-2 text-[#0f172a]/80 text-sm">
            <li>• Transformer profondément ton activité</li>
            <li>• Mettre en place une stratégie complète</li>
            <li>• Franchir plusieurs paliers</li>
            <li>• Bénéficier d'un accompagnement de longue durée</li>
          </ul>
        </div>
      </div>

      <div class="pt-6 mt-auto space-y-3">
        <p class="text-sm text-[#0A6BCE] font-semibold text-center mb-0">🛡️ Après la première session (l'audit), si elle ne t'a rien apporté, tu arrêtes là et je te rembourse les sessions restantes.</p>
        <p class="text-center text-sm font-semibold text-[#0f172a]/70">Régler en ligne par carte bancaire (via Stripe)</p>
        <button onclick="window.CedricVPayment && window.CedricVPayment.redirectToStripe('immersion', 'fr', event, 'unique')" class="btn-primary inline-flex items-center gap-2 w-full justify-center">
          Payer 2500 CHF
        </button>
        <button onclick="window.CedricVPayment && window.CedricVPayment.redirectToStripe('immersion', 'fr', event, '3x')" class="inline-flex items-center gap-2 w-full justify-center border-2 border-[#0A6BCE] text-[#0A6BCE] rounded-full px-5 py-3 font-semibold hover:bg-[#0A6BCE]/5">
          Payer en 3 × 850 CHF
        </button>
        <a href="{{ '/contact/?facture=immersion' | relativeUrl }}" class="block text-center text-sm text-[#0A6BCE] underline">Je préfère recevoir une facture</a>
        <a href="https://cal.com/cedricv/session" target="_blank" rel="noopener noreferrer" class="block text-center text-sm text-[#0A6BCE] underline">Ou m'appeler pour clarifier mon besoin (gratuit)</a>
      </div>
    </div>
  </div>

  <section class="section-card p-6 bg-[#0A6BCE]/5 border-l-4 border-[#0A6BCE] rounded-r-lg">
    <p class="text-[#0f172a]/80 text-sm">
      <strong>Note :</strong> pour les formules Croissance et Immersion, prévoir 1h30 pour l'audit de la première session. Si tu es en Suisse romande, je me déplace volontiers chez toi pour la première session.
    </p>
  </section>

  <section class="section-card p-8 bg-white space-y-6">
    <h2 class="text-2xl font-semibold text-[#0A6BCE] text-center">Comment ça fonctionne ?</h2>
    
    <div class="grid md:grid-cols-3 gap-6">
      <div class="text-center space-y-3">
        <div class="text-4xl font-bold text-[#0A6BCE]">1</div>
        <h3 class="text-lg font-semibold text-[#0A6BCE]">Audit</h3>
        <p class="text-[#0f172a]/80 text-sm">
          On échange pour clarifier tes besoins actuels les plus importants pour ton activité.
        </p>
      </div>
      <div class="text-center space-y-3">
        <div class="text-4xl font-bold text-[#0A6BCE]">2</div>
        <h3 class="text-lg font-semibold text-[#0A6BCE]">Sessions d'accompagnement 1:1</h3>
        <p class="text-[#0f172a]/80 text-sm">
          On travaille ensemble sur les points identifiés à l'étape 1, par priorité.
        </p>
      </div>
      <div class="text-center space-y-3">
        <div class="text-4xl font-bold text-[#0A6BCE]">3</div>
        <h3 class="text-lg font-semibold text-[#0A6BCE]">Mise en action</h3>
        <p class="text-[#0f172a]/80 text-sm">
          Tu mets en place les ajustements discutés avec mon soutien entre les sessions.
        </p>
      </div>
    </div>
  </section>

  <section class="section-card p-8 bg-[#0A6BCE]/5 border-l-4 border-[#0A6BCE] rounded-r-lg">
    <h2 class="text-2xl font-semibold text-[#0A6BCE] mb-4">Questions fréquentes</h2>
    
    <div class="space-y-6">
      <div>
        <h3 class="text-lg font-semibold text-[#0A6BCE] mb-2">Combien de temps entre les sessions ?</h3>
        <p class="text-[#0f172a]/80">
          C'est toi qui décides du rythme. À la fin de chaque session, on clarifie ensemble comment et quand se passera la suite.
        </p>
      </div>
      
      <div>
        <h3 class="text-lg font-semibold text-[#0A6BCE] mb-2">Combien de temps est-ce que cela va me demander ?</h3>
        <p class="text-[#0f172a]/80">
          Cela dépend des ajustements discutés. Je mets à disposition mon expertise et mes conseils mais ne réalise pas à ta place les points discutés. Je partagerai cependant mon expérience pour t'aider à prendre la voie la plus efficace possible.
        </p>
      </div>
      
      <div>
        <h3 class="text-lg font-semibold text-[#0A6BCE] mb-2">Ai-je accès aux rediffusions des sessions ?</h3>
        <p class="text-[#0f172a]/80">
          Oui, tu as accès aux rediffusions pour revoir à volonté les conseils personnalisés partagés par rapport à ta situation.
        </p>
      </div>
    </div>
  </section>

  <section class="text-center space-y-6">
    <div class="pt-6 pb-4">
      <a href="{{ '/accompagnement/individuel/#temoignages' | relativeUrl }}" class="inline-flex items-center gap-2 border-2 border-[#0A6BCE] text-[#0A6BCE] rounded-full px-7 py-3.5 font-semibold hover:bg-[#0A6BCE] hover:text-white transition-colors">
        Découvrir ce que disent les clients ayant déjà suivi Fluance Pro
        <span>→</span>
      </a>
    </div>
  </section>

  <section class="text-center space-y-6">
    <h2 class="text-3xl font-semibold text-[#0A6BCE]">Prêt·e à commencer ?</h2>
    <p class="text-xl text-[#0f172a]/80 mb-8">
      La première étape est un échange offert et sans engagement.
    </p>
    
    <div class="pt-6">
      <a href="https://cal.com/cedricv/session" target="_blank" rel="noopener noreferrer" class="btn-primary inline-flex flex-col items-center gap-1">
        <span class="flex items-center gap-2">
          Réserver ma séance de suite
          <span>→</span>
        </span>
        <span class="text-sm font-normal opacity-90">Offert et sans engagement.</span>
      </a>
    </div>
  </section>
</section>
