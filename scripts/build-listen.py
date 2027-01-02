#!/usr/bin/env python3
"""Writes the /listen/ read-along pages from one template. Run: python3 scripts/build-listen.py"""
import json, os, html, hashlib

SCENES = [['n01', '/assets/listen/prologue/scene-1.webp'], ['n02', '/assets/listen/prologue/scene-2.webp'],
          ['n05', '/assets/listen/prologue/scene-3.webp'], ['n11', '/assets/listen/prologue/scene-4.webp'],
          ['n12', '/assets/listen/prologue/scene-5.webp'], ['n13', '/assets/listen/prologue/scene-6.webp'],
          ['n14', '/assets/listen/prologue/scene-7.webp'], ['n17', '/assets/listen/prologue/scene-8.webp']]

SPOTIFY = 'https://open.spotify.com/show/7evRZ3Jv1RSArcuPvjMuh3'
SPOTIFY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zm4.8 15.15a.66.66 0 0 1-.9.22c-2.47-1.5-5.58-1.85-9.24-1.01a.66.66 0 1 1-.29-1.28c4-.92 7.44-.52 10.21 1.17.31.19.41.6.22.9zm1.28-2.85a.82.82 0 0 1-1.13.27c-2.83-1.74-7.14-2.24-10.48-1.23a.82.82 0 1 1-.48-1.57c3.82-1.16 8.57-.6 11.82 1.4.39.24.51.74.27 1.13zm.11-2.97C14.8 8.81 9.2 8.62 5.96 9.6a.98.98 0 1 1-.57-1.88c3.72-1.13 9.9-.91 13.8 1.4a.98.98 0 0 1-1 1.69z"/></svg>'

EPISODES = [   # English playthrough, in story order
  dict(page='listen/prologue/index.html', href='/listen/prologue/', label='Prologue', short='Prologue', title='Orbital Three “The Ears”'),
  dict(page='listen/chapter-1/index.html', href='/listen/chapter-1/', label='Chapter 1 · Scene 1', short='Ch. 1 · Scene 1', title='Assembly'),
  dict(page='listen/chapter-1-scene-2/index.html', href='/listen/chapter-1-scene-2/', label='Chapter 1 · Scene 2', short='Ch. 1 · Scene 2', title='The Hearth'),
  dict(page='listen/chapter-1-assets/index.html', href='/listen/chapter-1-assets/', label='Chapter 1 · Uplink', short='Ch. 1 · Uplink', title='Mission Assets'),
  dict(page='listen/chapter-2/index.html', href='/listen/chapter-2/', label='Chapter 2 · Scene 1', short='Ch. 2 · Scene 1', title='The Startend'),
  dict(page='listen/chapter-2-uplink/index.html', href='/listen/chapter-2-uplink/', label='Chapter 2 · Uplink', short='Ch. 2 · Uplink', title='Archival Transcript'),
  dict(page='listen/chapter-2-scene-2/index.html', href='/listen/chapter-2-scene-2/', label='Chapter 2 · Scene 2', short='Ch. 2 · Scene 2', title='The Wreck'),
  dict(page='listen/chapter-3/index.html', href='/listen/chapter-3/', label='Chapter 3 · Scene 1', short='Ch. 3 · Scene 1', title='Error 410'),
  dict(page='listen/chapter-3-scene-2/index.html', href='/listen/chapter-3-scene-2/', label='Chapter 3 · Scene 2', short='Ch. 3 · Scene 2', title='Managed Crisis'),
  dict(page='listen/chapter-3-scene-3/index.html', href='/listen/chapter-3-scene-3/', label='Chapter 3 · Scene 3', short='Ch. 3 · Scene 3', title='Jitter'),
  dict(page='listen/chapter-3-scene-4/index.html', href='/listen/chapter-3-scene-4/', label='Chapter 3 · Scene 4', short='Ch. 3 · Scene 4', title='Morse Code for Titans'),
  dict(page='listen/chapter-4/index.html', href='/listen/chapter-4/', label='Chapter 4', short='Ch. 4', title='The Grid'),
  dict(page='listen/chapter-5/index.html', href='/listen/chapter-5/', label='Chapter 5 · Scene 1', short='Ch. 5 · Scene 1', title='SOS'),
  dict(page='listen/chapter-5-scene-2/index.html', href='/listen/chapter-5-scene-2/', label='Chapter 5 · Scene 2', short='Ch. 5 · Scene 2', title='Stingray'),
  dict(page='listen/chapter-5-scene-3/index.html', href='/listen/chapter-5-scene-3/', label='Chapter 5 · Scene 3', short='Ch. 5 · Scene 3', title='Ruthless Efficiency'),
  dict(page='listen/chapter-5-scene-4/index.html', href='/listen/chapter-5-scene-4/', label='Chapter 5 · Scene 4', short='Ch. 5 · Scene 4', title='The Galley Draw'),
  dict(page='listen/chapter-6/index.html', href='/listen/chapter-6/', label='Chapter 6 · Scene 1', short='Ch. 6 · Scene 1', title='Deficit Projection'),
  dict(page='listen/chapter-6-scene-2/index.html', href='/listen/chapter-6-scene-2/', label='Chapter 6 · Scene 2', short='Ch. 6 · Scene 2', title='Harder'),
  dict(page='listen/chapter-6-scene-3/index.html', href='/listen/chapter-6-scene-3/', label='Chapter 6 · Scene 3', short='Ch. 6 · Scene 3', title='Warmth Is Entropy'),
  dict(page='listen/chapter-6-scene-4/index.html', href='/listen/chapter-6-scene-4/', label='Chapter 6 · Scene 4', short='Ch. 6 · Scene 4', title='Tolerances'),
  dict(page='listen/chapter-7/index.html', href='/listen/chapter-7/', label='Chapter 7 · Scene 1', short='Ch. 7 · Scene 1', title='Haul the New Dawn'),
  dict(page='listen/chapter-7-scene-2/index.html', href='/listen/chapter-7-scene-2/', label='Chapter 7 · Scene 2', short='Ch. 7 · Scene 2', title='Scrapper vs Juggernaut'),
  dict(page='listen/chapter-7-scene-3/index.html', href='/listen/chapter-7-scene-3/', label='Chapter 7 · Scene 3', short='Ch. 7 · Scene 3', title='The Second Pattern'),
  dict(page='listen/chapter-7-scene-4/index.html', href='/listen/chapter-7-scene-4/', label='Chapter 7 · Scene 4', short='Ch. 7 · Scene 4', title='Scrape. Clear. Swing.'),
  dict(page='listen/chapter-8/index.html', href='/listen/chapter-8/', label='Chapter 8 · Scene 1', short='Ch. 8 · Scene 1', title='Hotel Stingray'),
  dict(page='listen/chapter-8-scene-2/index.html', href='/listen/chapter-8-scene-2/', label='Chapter 8 · Scene 2', short='Ch. 8 · Scene 2', title='The Approach'),
  dict(page='listen/chapter-9/index.html', href='/listen/chapter-9/', label='Chapter 9 · Scene 1', short='Ch. 9 · Scene 1', title='Shimmercat'),
  dict(page='listen/chapter-9-scene-2/index.html', href='/listen/chapter-9-scene-2/', label='Chapter 9 · Scene 2', short='Ch. 9 · Scene 2', title='AIA'),
  dict(page='listen/chapter-9-scene-3/index.html', href='/listen/chapter-9-scene-3/', label='Chapter 9 · Scene 3', short='Ch. 9 · Scene 3', title='Deeper in the Vurnshaft'),
  dict(page='listen/chapter-10/index.html', href='/listen/chapter-10/', label='Chapter 10 · Scene 1', short='Ch. 10 · Scene 1', title='Watching the Pattern'),
  dict(page='listen/chapter-10-scene-2/index.html', href='/listen/chapter-10-scene-2/', label='Chapter 10 · Scene 2', short='Ch. 10 · Scene 2', title='Exploring the Vessel'),
  dict(page='listen/chapter-10-scene-3/index.html', href='/listen/chapter-10-scene-3/', label='Chapter 10 · Scene 3', short='Ch. 10 · Scene 3', title='The Spring'),
]

PAGES = {
  'listen/prologue/index.html': dict(
    lang='en', title='Prologue, full-cast audio — The Unfolding: Mairee',
    desc='Listen to the prologue of The Unfolding as a full-cast audio drama, with the text following along word by word.',
    brand='The Unfolding', kind='Full-cast audio', label='Prologue', heading='Orbital Three “The Ears”', icon='o3', opener='mechanic',
    start='Listen &amp; read along',
    hint='About 7 minutes. Best with headphones. Tap a word to jump there, tap an underlined name for its wiki card, or switch to Focus for one line at a time.',
    other=('/listen/proloog/', 'nl', 'Nederlands'),
    after='The story continues in Chapter 1.', after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data='/data/drama-prologue.json',
      names={'narrator': 'Narrator', 'frank': 'Frank Muro', 'gary': 'Gary', 'george': 'George', 'announcer': ''},
      cast={'frank': 'frank-muro', 'gary': 'gary'},
      heroCast=['frank-muro', 'gary'], heroPlaces=['orbital-three-the-ears', 'fns-brisinger', 'yreus-station-the-holm', 'mairee'],
      wikiAliases={},
      displayNames={},
      media={'title': 'Prologue', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Ships & stations', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels={'message': 'personal channel', 'memory': 'remembered'},
    )),
  'listen/chapter-1/index.html': dict(
    lang='en', title='Chapter 1, scene 1, full-cast audio — The Unfolding: Mairee',
    desc='Listen to the first scene of Chapter 1 of The Unfolding as a full-cast audio drama, with the text following along word by word.',
    brand='The Unfolding', kind='Full-cast audio', label='Chapter 1 · Scene 1', heading='Assembly', icon='homestead', opener='mechanic',
    start='Listen &amp; read along',
    hint='About 7 minutes. Best with headphones. Tap a word to jump there, tap an underlined name for its wiki card, or switch to Focus for one line at a time.',
    other=None,
    after='The story continues in the next scene.', after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data='/data/drama-chapter-1-scene-1.json',
      names={'narrator': 'Narrator', 'astrid': 'Astrid Vilde', 'frank': 'Frank Muro', 'ulre': 'Ulre Corbin', 'bris': 'Brisinger crew', 'announcer': ''},
      cast={'astrid': 'astrid-vilde', 'frank': 'frank-muro', 'ulre': 'ulre-corbin'},
      heroCast=['astrid-vilde', 'ulre-corbin', 'frank-muro'], heroPlaces=['homestead-dome', 'comms-bay', 'orbital-three-the-ears', 'fns-brisinger'],
      wikiAliases={'muro': 'frank-muro', 'muro’s': 'frank-muro', 'astrid': 'astrid-vilde', 'ulre': 'ulre-corbin', 'bris': 'fns-brisinger', 'the fold': 'the-zaytsev-aperture-fold', 'fold’s': 'the-zaytsev-aperture-fold'},
      displayNames={},
      scenes=[['i01', '/assets/listen/chapter-1/scene-1.webp'], ['i03', '/assets/listen/chapter-1/scene-2.webp'], ['sc', '/assets/listen/chapter-1/scene-3.webp'], ['n01', '/assets/listen/chapter-1/scene-4.webp'], ['n03', '/assets/listen/chapter-1/scene-5.webp'], ['n04', '/assets/listen/chapter-1/scene-6.webp'], ['n10', '/assets/listen/chapter-1/scene-7.webp'], ['n16', '/assets/listen/chapter-1/scene-8.webp'], ['n23', '/assets/listen/chapter-1/scene-9.webp'], ['u04', '/assets/listen/chapter-1/scene-10.webp'], ['a09', '/assets/listen/chapter-1/scene-11.webp']],
      media={'title': 'Chapter 1 · Scene 1: Assembly', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Places & ships', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels={'holo': 'holoscreen', 'thought': 'thinking', 'glitch': 'garbled transmission'},
    )),
  'listen/chapter-1-scene-2/index.html': dict(
    lang='en', title='Chapter 1, scene 2, full-cast audio — The Unfolding: Mairee',
    desc='Listen to the second scene of Chapter 1 of The Unfolding as a full-cast audio drama, with the text following along word by word.',
    brand='The Unfolding', kind='Full-cast audio', label='Chapter 1 · Scene 2', heading='The Hearth', icon='homestead', opener='mechanic',
    start='Listen &amp; read along',
    hint='About 8 minutes. Best with headphones. Tap a word to jump there, tap an underlined name for its wiki card, or switch to Focus for one line at a time.',
    other=None,
    after='The story continues in the next scene.', after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data='/data/drama-chapter-1-scene-2.json',
      names={'narrator': 'Narrator', 'astrid': 'Astrid Vilde', 'frank': 'Frank Muro', 'ulre': 'Ulre Corbin', 'voice': 'A voice from the crowd', 'announcer': ''},
      cast={'astrid': 'astrid-vilde', 'frank': 'frank-muro', 'ulre': 'ulre-corbin'},
      heroCast=['astrid-vilde'], heroPlaces=['homestead-dome', 'eyewyn-orbs', 'gravitic-suppressor'],
      wikiAliases={'muro': 'frank-muro', 'muro’s': 'frank-muro', 'astrid': 'astrid-vilde', 'ulre': 'ulre-corbin', 'bris': 'fns-brisinger', 'the fold': 'the-zaytsev-aperture-fold', 'fold’s': 'the-zaytsev-aperture-fold'},
      displayNames={},
      scenes=[['u01', '/assets/listen/chapter-1-scene-2/scene-1.webp'], ['sc', '/assets/listen/chapter-1-scene-2/scene-2.webp'], ['h02', '/assets/listen/chapter-1-scene-2/scene-3.webp'], ['h05', '/assets/listen/chapter-1-scene-2/scene-4.webp'], ['h09', '/assets/listen/chapter-1-scene-2/scene-olly.webp'], ['h10', '/assets/listen/chapter-1-scene-2/scene-5.webp'], ['h13', '/assets/listen/chapter-1-scene-2/scene-6.webp'], ['h17', '/assets/listen/chapter-1-scene-2/scene-7.webp'], ['h24', '/assets/listen/chapter-1-scene-2/scene-8.webp'], ['h26', '/assets/listen/chapter-1-scene-2/scene-9.webp'], ['h27', '/assets/listen/chapter-1-scene-2/scene-10.webp']],
      media={'title': 'Chapter 1 · Scene 2: The Hearth', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Places & ships', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels={'thought': 'thinking', 'uplink': 'uplink', 'uplink-term': 'uplink'},
    )),
  'listen/chapter-1-assets/index.html': dict(
    lang='en', title='Chapter 1, Uplink: Mission Assets, full-cast audio — The Unfolding: Mairee',
    desc='Listen to the Mission Assets uplink that closes Chapter 1 of The Unfolding: every ship, orbital and camp of the fleet at Mairee, with the text following along word by word.',
    brand='The Unfolding', kind='Full-cast audio', label='Chapter 1 · Uplink', heading='Mission Assets', icon='orbital-command', opener='mechanic',
    start='Listen &amp; read along',
    hint='About 5 minutes. Best with headphones. Tap a word to jump there, tap an underlined name for its wiki card, or switch to Focus for one line at a time.',
    other=None,
    after='Chapter 1 ends here. The story continues in Chapter 2.', after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data='/data/drama-chapter-1-assets.json',
      figure={'before': 'a3', 'src': '/assets/listen/chapter-1-assets/map.svg', 'link': '/map.html', 'linkText': 'Open the star map →', 'alt': 'Map of mission assets: from Sol to Mairee', 'caption': 'Map of mission assets', 'labels': {'m01': ['SOL SYSTEM', 'SOL', 'EARTH'], 'm02': ['SOLBAY', 'departure hub'], 'm03': ['KEPLER ARRAY', 'deep-space relay · waypoint'], 'm04': ['the Stragglers, en route', 'FNS MIMIR', 'FNS MUNINN', 'FNS HUGIN', 'FNS ALSVIN'], 'm05': ['YREUS SYSTEM', 'YRA'], 'm06': ['MAIREE'], 'm07': ['YREUS RELAY', 'the Yreus side of the Fold'], 'm08': ['en route to Mairee'], 'm09': ['FNS BRISINGER'], 'm10': ['FNS DÁINN'], 'm11': ['MAIREE, HER MOONS AND ORBITALS'], 'm12': ['FNS BYGUL', 'FNS TRJEGUL'], 'm13': ['ORBITAL COMMAND', 'O1 · THE EYES', 'O2 · THE LUNGS', 'O3 · THE EARS'], 'm14': ['ORBITAL COMMAND'], 'm15': ['O1 · THE EYES'], 'm16': ['O2 · THE LUNGS'], 'm17': ['O3 · THE EARS'], 'm18': ['IVALDI', 'FREYA', 'DELTA'], 'm19': ['FREYA', 'Homestead · the Sickle'], 'm20': ['IVALDI', 'the Plateau'], 'm21': ['DELTA', 'the Leaf, main camp']}},
      names={'narrator': 'Narrator', 'astrid': 'Astrid Vilde', 'frank': 'Frank Muro', 'ulre': 'Ulre Corbin', 'voice': 'A voice from the crowd', 'announcer': ''},
      cast={'astrid': 'astrid-vilde', 'frank': 'frank-muro', 'ulre': 'ulre-corbin'},
      heroCast=[], heroPlaces=['mairee', 'fns-brisinger', 'orbital-command', 'the-delta'],
      wikiAliases={'muro': 'frank-muro', 'muro’s': 'frank-muro', 'astrid': 'astrid-vilde', 'ulre': 'ulre-corbin', 'bris': 'fns-brisinger', 'the fold': 'the-zaytsev-aperture-fold', 'fold’s': 'the-zaytsev-aperture-fold'},
      displayNames={},
      scenes=[['up', '/assets/listen/chapter-1-assets/scene-01.webp'], ['m02', '/assets/listen/chapter-1-assets/scene-02.webp'], ['m03', '/assets/listen/chapter-1-assets/scene-03.webp'], ['m04', '/assets/listen/chapter-1-assets/scene-04.webp'], ['m05', '/assets/listen/chapter-1-assets/scene-05.webp'], ['m06', '/assets/listen/chapter-1-assets/scene-06.webp'], ['m07', '/assets/locations/holm.webp'], ['m09', '/assets/listen/chapter-1-assets/scene-07.webp'], ['m10', '/assets/listen/chapter-1-assets/scene-08.webp'], ['m12', '/assets/listen/chapter-1-assets/scene-09.webp'], ['m13', '/assets/listen/chapter-1-assets/scene-10.webp'], ['m14', '/assets/char/eva_bellamy.webp'], ['m14', '/assets/listen/chapter-1-assets/scene-11.webp', 10], ['m15', '/assets/listen/chapter-1-assets/scene-12.webp'], ['m16', '/assets/listen/chapter-1-assets/scene-13.webp'], ['m17', '/assets/listen/chapter-1-assets/scene-14.webp'], ['m18', '/assets/listen/chapter-1-assets/scene-15.webp'], ['m20', '/assets/listen/chapter-1-assets/scene-16.webp'], ['m21', '/assets/listen/chapter-1-assets/scene-17.webp']],
      media={'title': 'Chapter 1 · Uplink: Mission Assets', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Places & ships', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels={'uplink': 'uplink', 'uplink-term': 'uplink', 'uplink-sys': 'uplink', 'uplink-sub': 'uplink'},
    )),
  'listen/proloog/index.html': dict(
    lang='nl', title='Proloog, hoorspel — Na de Omslag',
    desc='Luister naar de proloog van Na de Omslag als hoorspel, met de tekst die woord voor woord meeloopt.',
    brand='Na de Omslag', kind='Hoorspel', label='Proloog', heading='Orbit Drie “De Oren”', icon='o3', opener='mechanic',
    start='Luister en lees mee',
    hint='Ongeveer 7 minuten. Het mooist met een koptelefoon. Tik op een woord om daarheen te springen, op een onderstreepte naam voor de wikikaart, of kies Focus voor één regel tegelijk.',
    other=('/listen/prologue/', 'en', 'English'),
    after='Ook in het Engels te beluisteren.', after_link=('/listen/prologue/', 'English version'),
    bar=dict(region='Audiospeler', play='Afspelen', seek='Zoeken', back='10 seconden terug', speed='Afspeelsnelheid', follow='Volgen', focus='Focus',
             focus_title='Eén regel tegelijk, groot en rustig leesbaar', resume='Terug naar de stem',
             scenes='Beelden', scenes_title='Scènebeelden achter de tekst (Focus-weergave)'),
    cfg=dict(
      data='/data/drama-proloog.json',
      names={'narrator': 'Verteller', 'frank': 'Frank Muro', 'gary': 'Geert', 'george': 'George', 'announcer': ''},
      cast={'frank': 'frank-muro', 'gary': 'gary'},
      heroCast=['frank-muro', 'gary'], heroPlaces=['orbital-three-the-ears', 'fns-brisinger', 'yreus-station-the-holm', 'mairee'],
      wikiAliases={'geert': 'gary', 'geerts': 'gary', 'geertje': 'gary', 'orbit drie': 'orbital-three-the-ears', 'de oren': 'orbital-three-the-ears',
                   'yreus-array': 'yreus-station-the-holm', 'orbit command': 'orbital-command', 'yreus-zijde': 'yreus-station-the-holm', 'franks': 'frank-muro'},
      displayNames={'gary': 'Geert', 'orbital-three-the-ears': 'Orbit Drie', 'yreus-station-the-holm': 'Yreus-array'},
      media={'title': 'Proloog', 'artist': 'S. Nyland', 'album': 'Na de Omslag — hoorspel'},
      strings={'play': 'Afspelen', 'pause': 'Pauzeren', 'cast': 'Rollen', 'places': 'Schepen & stations', 'close': 'Sluiten', 'fullEntry': 'Volledige wiki (Engels) →',
               'tags': {'char': 'Personage', 'ship': 'Schip', 'loc': 'Locatie', 'item': 'Object / techniek', 'ai': 'AI', 'org': 'Factie', 'biology': 'Biologie', 'lore': 'Achtergrond'}},
      labels={'message': 'privékanaal', 'memory': 'herinnering'},
    )),
  'listen/chapter-2/index.html': dict(
    lang='en', title='Chapter 2, scene 1, full-cast audio — The Unfolding: Mairee',
    desc='Listen to the first scene of Chapter 2 of The Unfolding as a full-cast audio drama, with the text following along word by word.',
    brand='The Unfolding', kind='Full-cast audio', label='Chapter 2 · Scene 1', heading='The Startend', icon='homestead', opener='mechanic',
    start='Listen &amp; read along',
    hint='About 10 minutes. Best with headphones. Free for Maireean Citizens: sign up with your email to listen. Tap a word to jump there, or switch to Focus for one line at a time.',
    other=None,
    after='The story continues in the next scene.', after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data='/data/drama-chapter-2-scene-1.json',
      gate=dict(heading='ENTER THE FOLD', body='Chapter 2 is for Maireean Citizens. Sign up with your email to keep listening, free.'),
      names={'narrator': 'Narrator', 'oliver': 'Oliver Savannen', 'next': 'Next', 'kaspar': 'Kaspar Savannen', 'parents': 'Kaspar & Laura Savannen', 'announcer': ''},
      cast={'oliver': 'oliver-savannen', 'next': 'next', 'kaspar': 'kaspar-savannen', 'parents': 'laura-savannen'},
      heroCast=['oliver-savannen', 'next'], heroPlaces=['cog-egg', 'cix-contained-intelligence-executor', 'fns-brisinger', 'the-grid-cog'],
      wikiAliases={'olly': 'oliver-savannen', 'oliver': 'oliver-savannen', 'bris': 'fns-brisinger', 'brisinger': 'fns-brisinger', 'brisinger’s': 'fns-brisinger', 'the fold': 'the-zaytsev-aperture-fold', 'cix': 'cix-contained-intelligence-executor', 'cog': 'the-grid-cog', 'egg': 'cog-egg', 'freya': 'fns-freya'},
      displayNames={},
      scenes=[['e01', '/assets/locations/fold.webp'], ['sc', '/assets/listen/chapter-2/scene-2.webp'], ['n07', '/assets/listen/chapter-2/scene-hall.webp'], ['n14', '/assets/listen/chapter-2/scene-desk2.webp'], ['n21', '/assets/items/egg.webp'], ['n25', '/assets/listen/chapter-2/scene-holo.webp'], ['n29', '/assets/listen/chapter-2/scene-cix2.webp'], ['n37', '/assets/locations/harbor.webp'], ['n39', '/assets/listen/chapter-2/scene-7.webp'], ['n42', '/assets/listen/chapter-2/scene-8.webp'], ['n46', '/assets/listen/chapter-2/scene-9.webp']],
      media={'title': 'Chapter 2 · Scene 1: The Startend', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Places & ships', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels={'thought': 'thinking', 'memory': 'remembered'},
    )),
  'listen/chapter-2-uplink/index.html': dict(
    lang='en', title='Chapter 2, Uplink: Archival Transcript, full-cast audio — The Unfolding: Mairee',
    desc='Listen to the archival transcript in Chapter 2 of The Unfolding: the final review where the mission chose its home on Mairee, as a full-cast audio drama with the text following along word by word.',
    brand='The Unfolding', kind='Full-cast audio', label='Chapter 2 · Uplink', heading='Archival Transcript', icon='orbital-command', opener='mechanic',
    start='Listen &amp; read along',
    hint='About 14 minutes. Best with headphones. Free for Maireean Citizens: sign up with your email to listen. Tap a word to jump there, tap an underlined name for its wiki card, or switch to Focus for one line at a time.',
    other=None,
    after='The story continues in the next scene.', after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data='/data/drama-chapter-2-uplink.json',
      gate=dict(heading='ENTER THE FOLD', body='Chapter 2 is for Maireean Citizens. Sign up with your email to keep listening, free.'),
      names={'narrator': 'Narrator', 'farley': 'Prof. Adrian Farley', 'reed': 'Gen. Dennis Reed', 'astrid': 'Cmdr. Astrid Vilde', 'weaver': 'CIX Weaver', 'announcer': ''},
      cast={'farley': 'adrian-farley', 'reed': 'dennis-reed', 'astrid': 'astrid-vilde'},
      heroCast=['astrid-vilde', 'dennis-reed', 'adrian-farley'], heroPlaces=['the-delta', 'the-plateau', 'the-sickle', 'shimmercat'],
      wikiAliases={'delta': 'the-delta', 'plateau': 'the-plateau', 'sickle': 'the-sickle', 'mrs': 'the-myco-rhizomic-system-mrs', 'myco-rhizomic': 'the-myco-rhizomic-system-mrs', 'corbin': 'ulre-corbin', 'freya': 'fns-freya', 'vilde': 'astrid-vilde', 'reed': 'dennis-reed', 'farley': 'adrian-farley', 'adrian': 'adrian-farley', 'mairee': 'mairee', 'shimmercat': 'shimmercat'},
      displayNames={},
      scenes=[['up', '/assets/listen/chapter-2-uplink/scene-review4.webp'], ['t02', '/assets/char/dennis_reed.webp'], ['t05', '/assets/locations/delta.webp'], ['t08', '/assets/bio/shimmercat.webp'], ['t09', '/assets/locations/delta.webp'], ['t11', '/assets/char/adrian_farley.webp'], ['t13', '/assets/char/astrid_vilde.webp'], ['t14', '/assets/fleet/ivaldi.webp'], ['t16', '/assets/char/astrid_vilde.webp'], ['t18', '/assets/char/adrian_farley.webp'], ['t20', '/assets/char/dennis_reed.webp'], ['t23', '/assets/fleet/freya.webp'], ['t25', '/assets/char/adrian_farley.webp'], ['t27', '/assets/char/astrid_vilde.webp'], ['t29', '/assets/char/dennis_reed.webp'], ['t31a', '/assets/char/adrian_farley.webp'], ['t33', '/assets/char/astrid_vilde.webp'], ['t34a', '/assets/listen/chapter-2-uplink/scene-review4.webp'], ['t39', '/assets/char/ulre_corbin.webp'], ['t45', '/assets/char/astrid_vilde.webp'], ['t46', '/assets/fleet/freya.webp'], ['t47', '/assets/listen/chapter-2-uplink/scene-review4.webp'], ['e02', '/assets/locations/delta.webp'], ['e03', '/assets/bio/fanged-bloom.webp']],
      media={'title': 'Chapter 2 · Uplink: Archival Transcript', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Places & ships', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels={'cix': 'annotation', 'uplink-sys': 'record', 'uplink-head': 'uplink'},
    )),
  'listen/chapter-2-scene-2/index.html': dict(
    lang='en', title='Chapter 2, scene 2, full-cast audio — The Unfolding: Mairee',
    desc='Listen to the closing scene of Chapter 2 of The Unfolding as a full-cast audio drama: Oliver wakes in the wreck of the Brisinger and finds Læsa. The text follows along word by word.',
    brand='The Unfolding', kind='Full-cast audio', label='Chapter 2 · Scene 2', heading='The Wreck', icon='homestead', opener='mechanic',
    start='Listen &amp; read along',
    hint='About 4 minutes. Best with headphones. Free for Maireean Citizens: sign up with your email to listen. Tap a word to jump there, tap an underlined name for its wiki card, or switch to Focus for one line at a time.',
    other=None,
    after='Chapter 2 ends here. The story continues in Chapter 3.', after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data='/data/drama-chapter-2-scene-2.json',
      gate=dict(heading='ENTER THE FOLD', body='Chapter 2 is for Maireean Citizens. Sign up with your email to keep listening, free.'),
      names={'narrator': 'Narrator', 'oliver': 'Oliver Savannen', 'laesa': 'Læsa', 'announcer': ''},
      cast={'oliver': 'oliver-savannen', 'laesa': 'læsa'},
      heroCast=['oliver-savannen', 'læsa'], heroPlaces=['fns-brisinger'],
      wikiAliases={'olly': 'oliver-savannen', 'oliver': 'oliver-savannen', 'dusty': 'oliver-savannen', 'læsa': 'læsa', 'brisinger': 'fns-brisinger', 'brisinger’s': 'fns-brisinger'},
      displayNames={},
      scenes=[['sc', '/assets/listen/chapter-2-scene-2/scene-wreck.webp'], ['n08', '/assets/listen/chapter-2-scene-2/scene-laesa.webp'], ['n11', '/assets/char/oliver_savannen.webp'], ['l02', '/assets/char/læsa.png'], ['o04', '/assets/char/oliver_savannen.webp'], ['n16', '/assets/char/læsa.png'], ['n18', '/assets/listen/chapter-2-scene-2/scene-run3.webp'], ['o07', '/assets/char/oliver_savannen.webp'], ['n20', '/assets/listen/chapter-2-scene-2/scene-run3.webp']],
      media={'title': 'Chapter 2 · Scene 2: The Wreck', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Places & ships', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels={'thought': 'thinking'},
    )),
}

def _ch3(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, aliases, scenes, labels, after):
    return dict(
    lang='en', title=f'Chapter 3, scene {n}, full-cast audio — The Unfolding: Mairee',
    desc=desc,
    brand='The Unfolding', kind='Full-cast audio', label=f'Chapter 3 · Scene {n}', heading=heading, icon=icon, opener='mechanic',
    start='Listen &amp; read along',
    hint=f'About {mins} minutes. Best with headphones. Free for Maireean Citizens: sign up with your email to listen. Tap a word to jump there, tap an underlined name for its wiki card, or switch to Focus for one line at a time.',
    other=None,
    after=after, after_link=('/reader.html', 'Keep reading'),
    bar=dict(region='Audio player', play='Play', seek='Seek', back='Back 10 seconds', speed='Playback speed', follow='Follow', focus='Focus',
             focus_title='One line at a time, large and easy to read', resume='Back to the voice',
             scenes='Images', scenes_title='Scene images behind the text (Focus view)'),
    cfg=dict(
      data=data,
      gate=dict(heading='ENTER THE FOLD', body='Chapter 3 is for Maireean Citizens. Sign up with your email to keep listening, free.'),
      names=dict({'narrator': 'Narrator', 'announcer': ''}, **names),
      cast=cast, heroCast=heroCast, heroPlaces=heroPlaces,
      wikiAliases=aliases, displayNames={}, scenes=scenes,
      media={'title': f'Chapter 3 · Scene {n}: {heading}', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'},
      strings={'play': 'Play', 'pause': 'Pause', 'cast': 'Cast', 'places': 'Places & ships', 'close': 'Close', 'fullEntry': 'Full entry in the wiki →',
               'tags': {'char': 'Character', 'ship': 'Ship', 'loc': 'Location', 'item': 'Item / Tech', 'ai': 'AI', 'org': 'Faction', 'biology': 'Biology', 'lore': 'Lore'}},
      labels=labels,
    ))

L3 = '/assets/listen/chapter-3/'
PAGES['listen/chapter-3/index.html'] = _ch3('listen/chapter-3/index.html', 1, 'Error 410', 'o3',
    'Listen to the first scene of Chapter 3 of The Unfolding as a full-cast audio drama: alone on Orbital Three, Frank Muro and his CIX Gary try to reach the Fold. The text follows along word by word.',
    5, '/data/drama-chapter-3.json',
    {'frank': 'Frank Muro', 'gary': 'Gary'}, {'frank': 'frank-muro', 'gary': 'gary'},
    ['frank-muro', 'gary'], ['orbital-three-the-ears', 'yreus-station-the-holm'],
    {'muro': 'frank-muro', 'frank': 'frank-muro', 'gary': 'gary', 'yreus': 'yreus-station-the-holm', 'fold': 'the-zaytsev-aperture-fold'},
    [['e01', '/assets/listen/prologue/scene-5.webp'], ['sc', '/assets/locations/ears.webp'], ['n01', '/assets/listen/prologue/scene-1.webp'], ['n03', '/assets/listen/prologue/scene-7.webp'], ['n05', '/assets/locations/ears.webp'], ['f01', '/assets/listen/prologue/scene-2.webp'], ['n11', '/assets/char/frank_muro.webp'], ['n12', '/assets/listen/prologue/scene-8.webp'], ['n13', '/assets/listen/prologue/scene-2.webp'], ['n16', '/assets/listen/prologue/scene-1.webp']],
    {'gary': 'CIX', 'code': 'console', 'thought': 'thinking'}, 'The story continues in the next scene.')
PAGES['listen/chapter-3-scene-2/index.html'] = _ch3('listen/chapter-3-scene-2/index.html', 2, 'Managed Crisis', 'freyops',
    'Listen to the second scene of Chapter 3 of The Unfolding as a full-cast audio drama: in a stripped FreyOps Central, Ulre Corbin and Orbit Controller Eva Bellamy decide what the colony can afford. The text follows along word by word.',
    8, '/data/drama-chapter-3-scene-2.json',
    {'ulre': 'Ulre Corbin', 'bellamy': 'Eva Bellamy', 'ensign': 'Ensign'}, {'ulre': 'ulre-corbin', 'bellamy': 'eva-bellamy'},
    ['ulre-corbin', 'eva-bellamy', 'benjamin-westhoff', 'frank-muro'], ['freyops-central', 'fns-dáinn', 'fns-brisinger', 'orbital-three-the-ears'],
    {'ulre': 'ulre-corbin', 'corbin': 'ulre-corbin', 'bellamy': 'eva-bellamy', 'westhoff': 'benjamin-westhoff', 'ben’s': 'benjamin-westhoff', 'muro': 'frank-muro', 'dáinn': 'fns-dáinn', 'brisinger': 'fns-brisinger', 'bris': 'fns-brisinger', 'bygul': 'fns-bygul', 'trjegul': 'fns-trjegul', 'grid': 'the-grid-cog'},
    [['e01', '/assets/locations/freyops.webp'], ['k01', '/assets/items/the-grid-cog.webp'], ['u01', '/assets/char/ulre_corbin.webp'], ['n10', '/assets/char/eva_bellamy.webp'], ['b03', '/assets/fleet/dainn.webp'], ['u10', '/assets/char/ulre_corbin.webp'], ['n15', '/assets/fleet/brisinger.webp'], ['b06', '/assets/char/eva_bellamy.webp'], ['u13', '/assets/char/ulre_corbin.webp'], ['n19', '/assets/locations/ears.webp'], ['b09', '/assets/char/frank_muro.webp'], ['u18', '/assets/char/ulre_corbin.webp'], ['b12', '/assets/char/eva_bellamy.webp'], ['n27', '/assets/locations/freyops.webp']],
    {'holo': 'holoscreen', 'screen': 'on screen', 'thought': 'thinking'}, 'The story continues in the next scene.')
PAGES['listen/chapter-3-scene-3/index.html'] = _ch3('listen/chapter-3-scene-3/index.html', 3, 'Jitter', 'o3',
    'Listen to the third scene of Chapter 3 of The Unfolding as a full-cast audio drama: Frank Muro hides a message for the Dáinn in junk code while his CIX starts to dream. The text follows along word by word.',
    6, '/data/drama-chapter-3-scene-3.json',
    {'frank': 'Frank Muro', 'gary': 'Gary', 'whisper': ''}, {'frank': 'frank-muro', 'gary': 'gary'},
    ['frank-muro', 'gary', 'dominic-beltrán'], ['orbital-three-the-ears', 'fns-dáinn'],
    {'muro': 'frank-muro', 'frank': 'frank-muro', 'gary': 'gary', 'dáinn': 'fns-dáinn', 'beltrán': 'dominic-beltrán', 'westhoff': 'benjamin-westhoff', 'mairee': 'mairee'},
    [['sc', '/assets/locations/ears.webp'], ['n02', '/assets/fleet/dainn.webp'], ['f02', '/assets/listen/prologue/scene-2.webp'], ['n06', '/assets/listen/prologue/scene-3.webp'], ['n08', '/assets/listen/prologue/scene-4.webp'], ['n11', '/assets/listen/prologue/scene-1.webp'], ['n12', '/assets/listen/prologue/scene-5.webp'], ['n15', '/assets/listen/prologue/scene-2.webp'], ['n16', '/assets/listen/prologue/scene-1.webp']],
    {'gary': 'CIX', 'glitch': 'syntactic decay', 'code': 'diagnostic screen', 'screen': 'comment line', 'whisper': 'a whisper'}, 'The story continues in the next scene.')
PAGES['listen/chapter-3-scene-4/index.html'] = _ch3('listen/chapter-3-scene-4/index.html', 4, 'Morse Code for Titans', 'dainn',
    'Listen to the closing scene of Chapter 3 of The Unfolding as a full-cast audio drama: aboard the Dáinn, Captain Westhoff decodes Muro’s message and decides to knock on the Brisinger’s door with gravity. The text follows along word by word.',
    8, '/data/drama-chapter-3-scene-4.json',
    {'ben': 'Ben Westhoff', 'jia': 'Ionie Jia', 'dom': 'Dom Beltrán', 'bellamy': 'Orbital Command'}, {'ben': 'benjamin-westhoff', 'jia': 'ionie-jia', 'dom': 'dominic-beltrán'},
    ['benjamin-westhoff', 'ionie-jia', 'dominic-beltrán', 'astrid-vilde'], ['fns-dáinn', 'fns-brisinger'],
    {'westhoff': 'benjamin-westhoff', 'ben': 'benjamin-westhoff', 'jia': 'ionie-jia', 'beltrán': 'dominic-beltrán', 'dom': 'dominic-beltrán', 'bellamy': 'eva-bellamy', 'corbin': 'ulre-corbin', 'vilde': 'astrid-vilde', 'muro': 'frank-muro', 'dáinn': 'fns-dáinn', 'brisinger': 'fns-brisinger', 'bris': 'fns-brisinger'},
    [['e01', '/assets/fleet/dainn.webp'], ['n01', '/assets/char/benjamin_westhoff.webp'], ['n04', '/assets/char/ionie_jia.webp'], ['w02', '/assets/char/benjamin_westhoff.webp'], ['n10', L3 + 'scene-bridge.webp'], ['n13', L3 + 'scene-gyro2.webp'], ['n14', '/assets/char/dom_beltran.webp'], ['n15', L3 + 'scene-gyro2.webp'], ['w10', '/assets/items/gravitic-suppressor.webp'], ['w13', '/assets/char/astrid_vilde.webp'], ['w15', '/assets/char/benjamin_westhoff.webp'], ['d07', '/assets/char/dom_beltran.webp'], ['w18', L3 + 'scene-gyro2.webp']],
    {'screen': 'on screen', 'thought': 'thinking'}, 'Chapter 3 ends here. The story continues in Chapter 4.')

L4 = '/assets/listen/chapter-4/'
_p4 = _ch3('listen/chapter-4/index.html', 1, 'The Grid', 'homestead',
    'Listen to Chapter 4 of The Unfolding as a full-cast audio drama: in their hab on the Freya Homestead, neuroscientist Joana Perera watches the Grid sedate her daughter, and her husband Ian is the one laying its pipes. The text follows along word by word.',
    10, '/data/drama-chapter-4.json',
    {'joana': 'Joana Perera', 'ian': 'Ian Perera', 'grid': 'The Grid', 'report': 'Crew log', 'astrogator': 'Astrogator'}, {'joana': 'joana-perera', 'ian': 'ian-perera'},
    ['joana-perera', 'ian-perera'], ['homestead-dome'],
    {'joana': 'joana-perera', 'jo': 'joana-perera', 'ian': 'ian-perera', 'ian’s': 'ian-perera', 'grid': 'the-grid-cog', 'grid’s': 'the-grid-cog', 'homestead': 'homestead-dome', 'homestead’s': 'homestead-dome', 'fold': 'the-zaytsev-aperture-fold'},
    [['e01', L4 + 'habs.webp'], ['n01', L4 + 'stew.webp'], ['n02', L4 + 'blocks2.webp'], ['n04', '/assets/char/joana_perera.webp'], ['r01', L4 + 'cathedral.webp'], ['n07', L4 + 'transit.webp'], ['n09', L4 + 'stew.webp'], ['n10', '/assets/items/the-grid-cog.webp'], ['n11', L4 + 'blocks2.webp'], ['k01', '/assets/items/the-grid-cog.webp'], ['n13', '/assets/char/joana_perera.webp'], ['n14', L4 + 'vent.webp'], ['k02', '/assets/items/the-grid-cog.webp'], ['n16', '/assets/char/joana_perera.webp'], ['n17', '/assets/char/ian_perera.webp'], ['j03', '/assets/char/joana_perera.webp'], ['i02', '/assets/char/ian_perera.webp'], ['j05', '/assets/char/joana_perera.webp'], ['i05', '/assets/char/ian_perera.webp'], ['n23', L4 + 'ian-bloodshot.webp'], ['k03', '/assets/items/the-grid-cog.webp'], ['n25', '/assets/char/joana_perera.webp'], ['n26', '/assets/char/ian_perera.webp'], ['k04', '/assets/items/the-grid-cog.webp'], ['n29', L4 + 'vent.webp'], ['n30', L4 + 'mirror-cracked.webp'], ['n32', '/assets/char/joana_perera.webp'], ['n33', '/assets/char/ian_perera.webp']],
    {'code': 'Grid interface', 'log': 'transit log', 'thought': 'thinking'}, 'Chapter 4 ends here. The story continues in Chapter 5.')
_p4['title'] = 'Chapter 4, full-cast audio — The Unfolding: Mairee'
_p4['label'] = 'Chapter 4'
_p4['cfg']['gate'] = dict(heading='ENTER THE FOLD', body='Chapter 4 is for Maireean Citizens. Sign up with your email to keep listening, free.')
_p4['cfg']['media'] = {'title': 'Chapter 4: The Grid', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'}
PAGES['listen/chapter-4/index.html'] = _p4

L5 = '/assets/listen/chapter-5/'
C = '/assets/char/'
_A5 = {'westhoff': 'benjamin-westhoff', 'ben': 'benjamin-westhoff', 'ben’s': 'benjamin-westhoff', 'jia': 'ionie-jia', 'jia’s': 'ionie-jia', 'ionie': 'ionie-jia', 'ionie’s': 'ionie-jia',
       'beltrán': 'dominic-beltrán', 'corbin': 'ulre-corbin', 'ulre': 'ulre-corbin', 'corbin’s': 'ulre-corbin', 'vilde': 'astrid-vilde', 'hale': 'alistair-hale', 'hale’s': 'alistair-hale',
       'alistair': 'alistair-hale', 'alistair’s': 'alistair-hale', 'stacey': 'stacey-kiran', 'stacey’s': 'stacey-kiran', 'kiran': 'stacey-kiran', 'eva': 'eva-bellamy', 'bellamy’s': 'eva-bellamy',
       'omar': 'omar-newton', 'omar’s': 'omar-newton', 'sachin': 'sachin-juyal', 'sachin’s': 'sachin-juyal', 'marek': 'marek', 'iren': 'iren', 'iren’s': 'iren',
       'dáinn': 'fns-dáinn', 'dáinn’s': 'fns-dáinn', 'brisinger': 'fns-brisinger', 'brisinger’s': 'fns-brisinger', 'bris': 'fns-brisinger', 'stingray': 'stingray', 'stingray’s': 'stingray',
       'yggdrasil': 'fns-yggdrasil', 'mairee': 'mairee', 'fold': 'the-zaytsev-aperture-fold', 'grid': 'the-grid-cog', 'mimir': 'fns-mimir'}
_LB5 = {'screen': 'on screen', 'holo': 'holo message', 'memory': 'memory', 'poem': 'from her book', 'thought': 'thinking'}
def _ch5(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, scenes, after):
    d = _ch3(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, _A5, scenes, _LB5, after)
    d['title'] = f'Chapter 5, scene {n}, full-cast audio — The Unfolding: Mairee'
    d['label'] = f'Chapter 5 · Scene {n}'
    d['cfg']['gate'] = dict(heading='ENTER THE FOLD', body='Chapter 5 is for Maireean Citizens. Sign up with your email to keep listening, free.')
    d['cfg']['media'] = {'title': f'Chapter 5 · Scene {n}: {heading}', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'}
    return d
PAGES['listen/chapter-5/index.html'] = _ch5('listen/chapter-5/index.html', 1, 'SOS', 'dainn',
    'Listen to the first scene of Chapter 5 of The Unfolding as a full-cast audio drama: on the gravity-sick Dáinn, Captain Westhoff gets Ulre Corbin’s threat, and the Brisinger answers with three letters. The text follows along word by word.',
    9, '/data/drama-chapter-5.json',
    {'ben': 'Ben Westhoff', 'jia': 'Ionie Jia', 'dom': 'Dom Beltrán', 'ulre': 'Ulre Corbin', 'alistair': 'Alistair Hale', 'vilde': 'Astrid Vilde'},
    {'ben': 'benjamin-westhoff', 'jia': 'ionie-jia', 'dom': 'dominic-beltrán', 'ulre': 'ulre-corbin', 'alistair': 'alistair-hale', 'vilde': 'astrid-vilde'},
    ['benjamin-westhoff', 'ionie-jia', 'ulre-corbin', 'astrid-vilde', 'alistair-hale', 'dominic-beltrán'], ['fns-dáinn', 'fns-brisinger', 'stingray'],
    [['e01', '/assets/fleet/dainn.webp'], ['n01', L5 + 'klaxon.webp'], ['n03', C + 'ionie_jia.webp'], ['t01', C + 'dom_beltran.webp'], ['n05', C + 'ionie_jia.webp'], ['k01', '/assets/fleet/brisinger.webp'], ['n08', C + 'benjamin_westhoff.webp'],
     ['n10', L5 + 'vilde-pod.webp'], ['u01', C + 'ulre_corbin.webp'], ['u02', '/assets/fleet/ivaldi.webp'], ['n13', L5 + 'miners.webp'], ['n14', C + 'ulre_corbin.webp'], ['n15', C + 'astrid_vilde.webp'], ['n16', C + 'benjamin_westhoff.webp'], ['n17', L5 + 'wine-lap.webp'], ['v01', C + 'astrid_vilde.webp'], ['n18', L5 + 'wine-floor.webp'],
     ['n19', L5 + 'klaxon.webp'], ['n20', C + 'benjamin_westhoff.webp'], ['k02', '/assets/fleet/brisinger.webp'], ['n22', L5 + 'holotable.webp'], ['n24', C + 'alistair_hale.webp'], ['n25', L5 + 'mug-v2.webp'],
     ['b07', '/assets/fleet/stingray.webp'], ['n32', C + 'ionie_jia.webp'], ['j02', C + 'stacey_kiran.webp'], ['n35', L5 + 'klaxon.webp'], ['d01', C + 'dom_beltran.webp'], ['k03', '/assets/fleet/brisinger.webp'], ['n38', L5 + 'holotable.webp']],
    'The story continues in the next scene.')
PAGES['listen/chapter-5-scene-2/index.html'] = _ch5('listen/chapter-5-scene-2/index.html', 2, 'Stingray', 'stingray',
    'Listen to the second scene of Chapter 5 of The Unfolding as a full-cast audio drama: pilot Alistair Hale and comms officer Stacey Kiran take the Stingray out toward the silent Brisinger. The text follows along word by word.',
    10, '/data/drama-chapter-5-scene-2.json',
    {'alistair': 'Alistair Hale', 'stacey': 'Stacey Kiran', 'ben': 'Ben Westhoff'},
    {'alistair': 'alistair-hale', 'stacey': 'stacey-kiran', 'ben': 'benjamin-westhoff'},
    ['alistair-hale', 'stacey-kiran', 'benjamin-westhoff'], ['stingray', 'fns-dáinn', 'fns-brisinger'],
    [['sc', '/assets/fleet/stingray.webp'], ['n01', L5 + 'switches.webp'], ['a01', C + 'alistair_hale.webp'], ['s01', C + 'stacey_kiran.webp'], ['n04', L5 + 'book-v2.webp'], ['n09', C + 'alistair_hale.webp'],
     ['n11', C + 'stacey_kiran.webp'], ['n13', L5 + 'hatch-latin.webp'], ['a08', C + 'alistair_hale.webp'], ['n18', '/assets/fleet/stingray.webp'], ['n21', C + 'benjamin_westhoff.webp'], ['a10', C + 'alistair_hale.webp'],
     ['n26', '/assets/fleet/dainn.webp'], ['n28', L5 + 'drive.webp'], ['n29', C + 'stacey_kiran.webp'], ['n36', '/assets/listen/chapter-4/transit.webp'], ['n38', C + 'alistair_hale.webp'], ['n42', '/assets/listen/chapter-4/transit.webp']],
    'The story continues in the next scene.')
PAGES['listen/chapter-5-scene-3/index.html'] = _ch5('listen/chapter-5-scene-3/index.html', 3, 'Ruthless Efficiency', 'orbital-command',
    'Listen to the third scene of Chapter 5 of The Unfolding as a full-cast audio drama: aboard Orbital Command, Ulre Corbin and Eva Bellamy settle Westhoff’s fate. The text follows along word by word.',
    5, '/data/drama-chapter-5-scene-3.json',
    {'ulre': 'Ulre Corbin', 'bellamy': 'Eva Bellamy'}, {'ulre': 'ulre-corbin', 'bellamy': 'eva-bellamy'},
    ['ulre-corbin', 'eva-bellamy', 'benjamin-westhoff', 'astrid-vilde'], ['orbital-command', 'fns-yggdrasil', 'mairee'],
    [['sc', '/assets/fleet/yggdrasil.webp'], ['n02', L5 + 'eva-wine.webp'], ['u01', C + 'ulre_corbin.webp'], ['e01', L5 + 'eva-wine.webp'], ['n09', L5 + 'wine-window-v2.webp'], ['u07', C + 'ulre_corbin.webp'],
     ['e06', L5 + 'eva-wine.webp'], ['n16', L5 + 'wine-window-v2.webp'], ['n17', L5 + 'smartfiber.webp'], ['n20', L5 + 'eva-wine.webp'], ['u10', C + 'ulre_corbin.webp']],
    'The story continues in the next scene.')
PAGES['listen/chapter-5-scene-4/index.html'] = _ch5('listen/chapter-5-scene-4/index.html', 4, 'The Galley Draw', 'dainn',
    'Listen to the closing scene of Chapter 5 of The Unfolding as a full-cast audio drama: four crew members drawn by lottery cook Red Planet Stir-fry with Chef Omar in the Dáinn’s galley. The text follows along word by word.',
    14, '/data/drama-chapter-5-scene-4.json',
    {'omar': 'Chef Omar', 'jia': 'Ionie Jia', 'sachin': 'Sachin Juyal', 'iren': 'Iren', 'marek': 'Marek', 'all': 'All', 'sfx': ''},
    {'omar': 'omar-newton', 'jia': 'ionie-jia', 'sachin': 'sachin-juyal', 'iren': 'iren', 'marek': 'marek'},
    ['omar-newton', 'ionie-jia', 'sachin-juyal', 'iren', 'marek'], ['fns-dáinn'],
    [['sc', '/assets/fleet/dainn.webp'], ['n01', L5 + 'wok.webp'], ['o01', C + 'chef_omar.webp'], ['n05', C + 'sachin_juyal.webp'], ['o03', C + 'chef_omar.webp'], ['n07', L5 + 'gochujang.webp'],
     ['n10', L5 + 'gochujang.webp'], ['n13', C + 'ionie_jia.webp'], ['n14', L5 + 'wok.webp'], ['n18', L5 + 'garlic.webp'], ['c01', C + 'sachin_juyal.webp'], ['m01', C + 'marek.webp'], ['i01', C + 'iren.webp'],
     ['n27', L5 + 'fishlamp-v2.webp'], ['n35', L5 + 'bread.webp'], ['n38', C + 'chef_omar.webp'], ['j02', C + 'ionie_jia.webp'], ['n49', C + 'iren.webp'], ['n52', C + 'sachin_juyal.webp'], ['n55', C + 'marek.webp'],
     ['n59', C + 'ionie_jia.webp'], ['n62', C + 'chef_omar.webp'], ['n71', L5 + 'liquor.webp'], ['n74', L5 + 'fudge.webp'], ['n75', L5 + 'fishlamp-v2.webp']],
    'Chapter 5 ends here. The story continues in Chapter 6.')

L6 = '/assets/listen/chapter-6/'
_A6 = dict(_A5, **{'laris': 'jin-laris', 'laris’s': 'jin-laris', 'chezin': 'mei-chezin', 'chezin’s': 'mei-chezin', 'mei': 'mei-chezin', 'jin': 'jin-laris', 'bygul': 'fns-bygul', 'trjegul': 'fns-trjegul', 'vanguard': 'vanguard', 'vanguards': 'vanguard', 'solbay': 'solbay', 'depeche': 'depeche', 'fox': 'freyops-central', 'freyops': 'freyops-central', 'heston': 'mateo-heston', 'freyport': 'freya-harbor-port', 'port': 'freya-harbor-port', 'valkyries': 'valkyries', 'jax': 'centurion-jax', 'jax’s': 'centurion-jax', 'heimward': 'centurion-jax', 'kirsten': 'kirsten-strand', 'strand': 'kirsten-strand', 'nasr': 'ahmed-nasr', 'jimenez': 'alani-jimenez', 'axel': 'jordan-axel', 'farley': 'sarah-farley', 'alsvin': 'fns-alsvin', 'muninn': 'fns-muninn', 'hugin': 'fns-hugin', 'ivaldi': 'fns-ivaldi', 'plateau': 'the-plateau', 'plateau’s': 'the-plateau',
       'delta': 'the-delta', 'delta’s': 'the-delta', 'orbital': 'orbital-command', 'storms': 'spore-storms'})
def _ch6(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, scenes, after):
    d = _ch3(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, _A6, scenes, _LB5, after)
    d['title'] = f'Chapter 6, scene {n}, full-cast audio — The Unfolding: Mairee'
    d['label'] = f'Chapter 6 · Scene {n}'
    d['cfg']['gate'] = dict(heading='ENTER THE FOLD', body='Chapter 6 is for Maireean Citizens. Sign up with your email to keep listening, free.')
    d['cfg']['media'] = {'title': f'Chapter 6 · Scene {n}: {heading}', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'}
    return d
PAGES['listen/chapter-6/index.html'] = _ch6('listen/chapter-6/index.html', 1, 'Deficit Projection', 'orbital-command',
    'Listen to the first scene of Chapter 6 of The Unfolding as a full-cast audio drama: on Orbital Command, Ulre Corbin and Eva Bellamy strike the stranded ships from the ledger, one by one. The text follows along word by word.',
    6, '/data/drama-chapter-6.json',
    {'ulre': 'Ulre Corbin', 'bellamy': 'Eva Bellamy'}, {'ulre': 'ulre-corbin', 'bellamy': 'eva-bellamy'},
    ['ulre-corbin', 'eva-bellamy'], ['orbital-command', 'fns-yggdrasil', 'fns-mimir', 'fns-brisinger'],
    [['e01', '/assets/fleet/yggdrasil.webp'], ['n01', C + 'ulre_corbin.webp'], ['n02', L6 + 'plaque.webp'], ['k01', L6 + 'projection.webp'], ['n03', '/assets/fleet/ivaldi.webp'], ['n04', '/assets/locations/theleaf.webp'],
     ['u01', C + 'ulre_corbin.webp'], ['n05', C + 'eva_bellamy.webp'], ['n06', L6 + 'projection.webp'], ['n07', '/assets/fleet/mimir.webp'], ['u03', C + 'ulre_corbin.webp'],
     ['n10', L6 + 'door.webp'], ['n11', '/assets/fleet/alsvin.webp'], ['u04', '/assets/fleet/ivaldi.webp'], ['n12', '/assets/fleet/muninn.webp'],
     ['n13', '/assets/fleet/brisinger.webp'], ['n15', L6 + 'projection.webp'], ['e03', C + 'eva_bellamy.webp'], ['u06', C + 'ulre_corbin.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-6-scene-2/index.html'] = _ch6('listen/chapter-6-scene-2/index.html', 2, 'Harder', 'freyops',
    'Listen to the second scene of Chapter 6 of The Unfolding as a full-cast audio drama: on the Guardian training deck, Heimward Jax breaks two recruits in the mud, then hands First Guardian Kirsten Strand an assignment in the Delta. The text follows along word by word.',
    8, '/data/drama-chapter-6-scene-2.json',
    {'jax': 'Heimward Jax', 'kirsten': 'Kirsten Strand', 'nasr': 'Ahmed Nasr'}, {'jax': 'centurion-jax', 'kirsten': 'kirsten-strand', 'nasr': 'ahmed-nasr'},
    ['centurion-jax', 'kirsten-strand', 'ahmed-nasr', 'alani-jimenez', 'jordan-axel'], ['freyops-central', 'the-delta'],
    [['sc', '/assets/locations/freyops.webp'], ['n01', C + 'centurion_jax.webp'], ['n02', L6 + 'boot.webp'], ['n03', L6 + 'batons.webp'], ['x01', C + 'centurion_jax.webp'],
     ['n07', C + 'alani_jimenez.webp'], ['n10', L6 + 'boot.webp'], ['n12', C + 'ahmed_nasr.webp'], ['n14', L6 + 'batons.webp'], ['x13', C + 'centurion_jax.webp'],
     ['n21', C + 'kirsten_strand.webp'], ['x14', C + 'centurion_jax.webp'], ['n25', '/assets/locations/delta.webp'], ['n30', C + 'alani_jimenez.webp'], ['x17', C + 'centurion_jax.webp'],
     ['n32', C + 'jordan_axel.webp'], ['k07', C + 'kirsten_strand.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-6-scene-3/index.html'] = _ch6('listen/chapter-6-scene-3/index.html', 3, 'Warmth Is Entropy', 'depeche',
    'Listen to the third scene of Chapter 6 of The Unfolding as a full-cast audio drama: Ulre Corbin rides the Corridor down to Freyport and orders the Grid into every hab. The text follows along word by word.',
    8, '/data/drama-chapter-6-scene-3.json',
    {'ulre': 'Ulre Corbin'}, {'ulre': 'ulre-corbin'},
    ['ulre-corbin', 'astrid-vilde'], ['the-corridor', 'freyops-central', 'homestead-dome'],
    [['sc', '/assets/fleet/depeche.webp'], ['n01', '/assets/locations/the-corridor.webp'], ['n02', C + 'ulre_corbin.webp'], ['n03', '/assets/listen/chapter-4/habs.webp'], ['n06', '/assets/listen/chapter-4/vent.webp'],
     ['n07', '/assets/fleet/depeche.webp'], ['u01', C + 'ulre_corbin.webp'], ['u02', C + 'astrid_vilde.webp'], ['n09', L6 + 'fox-hq.webp'], ['n11', '/assets/locations/harbor.webp'],
     ['n13', L6 + 'plaza.webp'], ['n15', '/assets/listen/chapter-4/habs.webp'], ['n16', '/assets/fleet/valkyries.webp'], ['n17', '/assets/locations/mairee.webp'], ['n18a', L6 + 'fox-hq.webp'], ['n18b', '/assets/locations/homestead-dome.webp'],
     ['n19', '/assets/locations/freyops.webp'], ['n20', L6 + 'collar.webp'], ['u06', C + 'ulre_corbin.webp'], ['n24', '/assets/listen/chapter-4/habs.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-6-scene-4/index.html'] = _ch6('listen/chapter-6-scene-4/index.html', 4, 'Tolerances', 'orbital-command',
    'Listen to the closing scene of Chapter 6 of The Unfolding as a full-cast audio drama: Eva Bellamy faces the captains of the Bygul and the Trjegul, then turns one of them. The text follows along word by word.',
    10, '/data/drama-chapter-6-scene-4.json',
    {'bellamy': 'Eva Bellamy', 'laris': 'Jin Laris', 'chezin': 'Mei Chezin'}, {'bellamy': 'eva-bellamy', 'laris': 'jin-laris', 'chezin': 'mei-chezin'},
    ['eva-bellamy', 'jin-laris', 'mei-chezin', 'ulre-corbin', 'astrid-vilde'], ['orbital-command', 'fns-bygul', 'fns-trjegul'],
    [['sc', '/assets/fleet/yggdrasil.webp'], ['n01', L6 + 'holo-captains.webp'], ['n02', C + 'jin_laris.webp'], ['n03', C + 'mei_chezin.webp'], ['c01', '/assets/locations/drop-four.webp'], ['e01', C + 'eva_bellamy.webp'],
     ['c02', C + 'mei_chezin.webp'], ['e03', L5 + 'vilde-pod.webp'], ['n09', L6 + 'projection.webp'], ['n10', '/assets/fleet/bygul-trjegul.webp'], ['n11', '/assets/fleet/vanguard.webp'],
     ['n13', '/assets/locations/mairee.webp'], ['n16', '/assets/locations/solbay.webp'], ['n17', C + 'ulre_corbin.webp'], ['n18', C + 'jin_laris.webp'], ['e04', C + 'eva_bellamy.webp'],
     ['e12', L5 + 'vilde-pod.webp'], ['l04', C + 'jin_laris.webp'], ['e15', L5 + 'vilde-pod.webp'], ['n36', L6 + 'wrist.webp']],
    'Chapter 6 ends here. The story continues in Chapter 7.')

L7 = '/assets/listen/chapter-7/'
_A7 = dict(_A6, **{'oliver': 'oliver-savannen', 'oliver’s': 'oliver-savannen', 'olly': 'oliver-savannen', 'olly’s': 'oliver-savannen', 'laura': 'laura-savannen', 'kaspar': 'kaspar-savannen', 'savannen': 'oliver-savannen',
       'ian': 'ian-perera', 'ian’s': 'ian-perera', 'joana': 'joana-perera', 'joana’s': 'joana-perera', 'perera': 'joana-perera', 'sutherland': 'lysanne-sutherland',
       'mechdroid': 'oliver-mechdroid', 'nutripaste': 'nutrient-paste-nutripaste', 'grid': 'the-grid-cog', 'grid’s': 'the-grid-cog', 'zaytsev': 'the-zaytsev-aperture-fold',
       'yggdrasil': 'fns-yggdrasil', 'freya': 'fns-freya', 'alsvin': 'fns-alsvin', 'brisinger': 'fns-brisinger', 'kepler': 'kepler-array', 'sickle': 'the-sickle', 'smashout': 'smashout',
       'homestead': 'homestead-dome', 'homestead’s': 'homestead-dome', 'skuld': 'skuld', 'verdandi': 'verdandi', 'urdra': 'urdra'})
def _ch7(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, scenes, after):
    d = _ch3(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, _A7, scenes, _LB5, after)
    d['title'] = f'Chapter 7, scene {n}, full-cast audio — The Unfolding: Mairee'
    d['label'] = f'Chapter 7 · Scene {n}'
    d['cfg']['gate'] = dict(heading='ENTER THE FOLD', body='Chapter 7 is for Maireean Citizens. Sign up with your email to keep listening, free.')
    d['cfg']['media'] = {'title': f'Chapter 7 · Scene {n}: {heading}', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'}
    return d
PAGES['listen/chapter-7/index.html'] = _ch7('listen/chapter-7/index.html', 1, 'Haul the New Dawn', 'solbay',
    'Listen to the first scene of Chapter 7 of The Unfolding as a full-cast audio drama: two cycles before the Unfolding, on the boarding deck of Solbay Station, Oliver watches the Freya Fleet assemble and says goodbye to his mother. The text follows along word by word.',
    7, '/data/drama-chapter-7.json',
    {'laura': 'Laura Savannen', 'kaspar': 'Kaspar Savannen', 'oliver': 'Oliver Savannen'}, {'laura': 'laura-savannen', 'kaspar': 'kaspar-savannen', 'oliver': 'oliver-savannen'},
    ['oliver-savannen', 'laura-savannen', 'kaspar-savannen'], ['solbay', 'fns-yggdrasil', 'fns-freya', 'fns-alsvin', 'the-zaytsev-aperture-fold'],
    [['sc', '/assets/locations/solbay.webp'], ['n01', C + 'oliver_savannen.webp'], ['n02', '/assets/fleet/yggdrasil.webp'], ['n03', '/assets/fleet/alsvin.webp'], ['m01', C + 'laura_savannen.webp'],
     ['n05', L7 + 'alsvin-patch.webp'], ['m03', C + 'laura_savannen.webp'], ['n13', L7 + 'valkyrie-patch.webp'], ['k01', C + 'kaspar_savannen.webp'], ['n16', '/assets/fleet/freya.webp'],
     ['n17', '/assets/fleet/yggdrasil.webp'], ['k03', C + 'kaspar_savannen.webp'], ['n20', '/assets/locations/fold.webp'], ['n21', '/assets/locations/mairee.webp'], ['n23', '/assets/locations/solbay.webp'],
     ['n25', '/assets/fleet/freya.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-7-scene-2/index.html'] = _ch7('listen/chapter-7-scene-2/index.html', 2, 'Scrapper vs Juggernaut', 'homestead',
    'Listen to the second scene of Chapter 7 of The Unfolding as a full-cast audio drama: thirteen clicks after the Unfolding, Ian Perera follows a power alert to Oliver’s hab, cuts him loose from the Grid, and stays for one game of Mechdroid. The text follows along word by word.',
    9, '/data/drama-chapter-7-scene-2.json',
    {'ian': 'Ian Perera', 'oliver': 'Oliver Savannen', 'joana': 'Joana Perera'}, {'ian': 'ian-perera', 'oliver': 'oliver-savannen', 'joana': 'joana-perera'},
    ['ian-perera', 'oliver-savannen', 'joana-perera'], ['homestead-dome', 'the-grid-cog', 'oliver-mechdroid'],
    [['sc', '/assets/items/nutrient-paste-nutripaste.webp'], ['n01b', C + 'ian_perera.webp'], ['n04', '/assets/items/the-grid-cog.webp'], ['n07', '/assets/listen/chapter-4/habs.webp'], ['n08', C + 'oliver_savannen.webp'],
     ['n11', L7 + 'junction.webp'], ['i05', C + 'ian_perera.webp'], ['n16', L7 + 'junction.webp'], ['i09', C + 'ian_perera.webp'], ['n23', L7 + 'scrapper.webp'],
     ['n29', L7 + 'skirmish.webp'], ['n36', C + 'ian_perera.webp'], ['n40', '/assets/listen/chapter-4/habs.webp'], ['j01', C + 'joana_perera.webp'], ['n42', '/assets/listen/chapter-4/vent.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-7-scene-3/index.html'] = _ch7('listen/chapter-7-scene-3/index.html', 3, 'The Second Pattern', 'homestead',
    'Listen to the third scene of Chapter 7 of The Unfolding as a full-cast audio drama: at home in Hab-Perera, Joana finds a second pattern looping through the brainwaves of the first landing crews, and brightest of all in her daughter. The text follows along word by word.',
    4, '/data/drama-chapter-7-scene-3.json',
    {'joana': 'Joana Perera'}, {'joana': 'joana-perera'},
    ['joana-perera'], ['homestead-dome', 'fns-yggdrasil'],
    [['sc', C + 'joana_perera.webp'], ['n03', '/assets/fleet/yggdrasil.webp'], ['n04', L7 + 'eeg.webp'], ['n06', C + 'joana_perera.webp'], ['n07', L7 + 'eeg.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-7-scene-4/index.html'] = _ch7('listen/chapter-7-scene-4/index.html', 4, 'Scrape. Clear. Swing.', 'homestead',
    'Listen to the closing scene of Chapter 7 of The Unfolding as a full-cast audio drama: Oliver scrapes the Homestead’s air turbines clean and dreams up a new Mechdroid to show Ian. The text follows along word by word.',
    8, '/data/drama-chapter-7-scene-4.json',
    {'sutherland': 'Lysanne Sutherland', 'hydro': 'Hydro crewman'}, {'sutherland': 'lysanne-sutherland'},
    ['oliver-savannen', 'lysanne-sutherland', 'ian-perera'], ['homestead-dome', 'the-sickle', 'the-plateau'],
    [['sc', C + 'oliver_savannen.webp'], ['n05', '/assets/listen/chapter-4/habs.webp'], ['n06', C + 'lysanne_sutherland.webp'], ['n08', L7 + 'turbines.webp'], ['t01', L7 + 'scrapper.webp'],
     ['n10', C + 'ian_perera.webp'], ['n11', L7 + 'glass.webp'], ['n12', '/assets/items/smashout-court.webp'], ['n13', L7 + 'scrapper.webp']],
    'Chapter 7 ends here. The story continues in Chapter 8.')

L8 = '/assets/listen/chapter-8/'
_A8 = dict(_A7, **{'alistair': 'alistair-hale', 'alistair’s': 'alistair-hale', 'stacey': 'stacey-kiran', 'stacey’s': 'stacey-kiran', 'stingray': 'stingray', 'beltrán’s': 'dominic-beltrán', 'bris': 'fns-brisinger', 'dáinn': 'fns-dáinn'})
def _ch8(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, scenes, after):
    d = _ch3(path, n, heading, icon, desc, mins, data, names, cast, heroCast, heroPlaces, _A8, scenes, _LB5, after)
    d['title'] = f'Chapter 8, scene {n}, full-cast audio — The Unfolding: Mairee'
    d['label'] = f'Chapter 8 · Scene {n}'
    d['cfg']['gate'] = dict(heading='ENTER THE FOLD', body='Chapter 8 is for Maireean Citizens. Sign up with your email to keep listening, free.')
    d['cfg']['media'] = {'title': f'Chapter 8 · Scene {n}: {heading}', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'}
    return d
PAGES['listen/chapter-8/index.html'] = _ch8('listen/chapter-8/index.html', 1, 'Hotel Stingray', 'stingray',
    'Listen to the first scene of Chapter 8 of The Unfolding as a full-cast audio drama: halfway to the Brisinger, Stacey and Alistair drift through a night on the Stingray, drinking their own recycled water and arguing about what a person is made of. The text follows along word by word.',
    7, '/data/drama-chapter-8.json',
    {'alistair': 'Alistair Hale', 'stacey': 'Stacey Kiran'}, {'alistair': 'alistair-hale', 'stacey': 'stacey-kiran'},
    ['stacey-kiran', 'alistair-hale'], ['stingray', 'fns-brisinger'],
    [['sc', '/assets/fleet/stingray.webp'], ['n01', L8 + 'drift.webp'], ['a01', C + 'alistair_hale.webp'], ['n06', L8 + 'filter.webp'], ['n09', L8 + 'pouch.webp'],
     ['s05', L8 + 'drift.webp'], ['s07', C + 'stacey_kiran.webp'], ['a12', C + 'alistair_hale.webp'], ['n18', L5 + 'book-v2.webp'], ['n21', C + 'stacey_kiran.webp'],
     ['n22', L8 + 'peanut.webp'], ['n26', '/assets/fleet/stingray.webp'], ['s14', C + 'stacey_kiran.webp'], ['n30', L8 + 'peanut.webp'], ['n33', '/assets/fleet/brisinger.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-8-scene-2/index.html'] = _ch8('listen/chapter-8-scene-2/index.html', 2, 'The Approach', 'stingray',
    'Listen to the closing scene of Chapter 8 of The Unfolding as a full-cast audio drama: on the approach to the Brisinger, a song on Alistair’s wrist-slate starts to warp, and Stacey realizes the ship’s clock can no longer be trusted. The text follows along word by word.',
    6, '/data/drama-chapter-8-scene-2.json',
    {'alistair': 'Alistair Hale', 'stacey': 'Stacey Kiran'}, {'alistair': 'alistair-hale', 'stacey': 'stacey-kiran'},
    ['stacey-kiran', 'alistair-hale', 'dominic-beltrán'], ['stingray', 'fns-dáinn', 'fns-brisinger'],
    [['sc', '/assets/fleet/stingray.webp'], ['s01', C + 'stacey_kiran.webp'], ['n03', C + 'alistair_hale.webp'], ['n05', L8 + 'lavalamp.webp'], ['a02', C + 'alistair_hale.webp'],
     ['s05', '/assets/fleet/dainn.webp'], ['s07', C + 'dom_beltran.webp'], ['n14a', L8 + 'burn.webp'], ['s10', C + 'stacey_kiran.webp'], ['a07', C + 'alistair_hale.webp'],
     ['n17', L5 + 'klaxon.webp'], ['n21', L8 + 'burn.webp'], ['n23', L8 + 'lavalamp.webp']],
    'Chapter 8 ends here. The story continues in Chapter 9.')

L9 = '/assets/listen/chapter-9/'
B = '/assets/bio/'; I = '/assets/items/'
_A9 = dict(_A8, **{'vurns': 'vurn', 'scitters': 'scitter', 'shuv': 'shuvs', 'burr-vines': 'burr-vine', 'leaf': 'the-leaf', 'delta': 'the-delta', 'myco-rhizomic': 'the-myco-rhizomic-system-mrs', 'gramophone': 'shrieker', 'shimmercats': 'shimmercat', 'ahmed': 'ahmed-nasr', 'alani': 'alani-jimenez', 'sarah': 'sarah-farley', 'adrian': 'adrian-farley'})
_N9 = {'kirsten': 'Kirsten Strand', 'farley': 'Sarah Farley', 'jimenez': 'Alani Jimenez', 'axel': 'Jordan Axel', 'nasr': 'Ahmed Nasr', 'scitter': 'Scitter'}
_LB9 = {'screen': 'comms', 'memory': 'vision', 'thought': 'thinking'}
_C9 = {'kirsten': 'kirsten-strand', 'farley': 'sarah-farley', 'jimenez': 'alani-jimenez', 'axel': 'jordan-axel', 'nasr': 'ahmed-nasr', 'scitter': 'scitter'}
def _ch9(path, n, heading, icon, desc, mins, data, cast, heroCast, heroPlaces, scenes, after):
    d = _ch3(path, n, heading, icon, desc, mins, data, _N9, cast, heroCast, heroPlaces, _A9, scenes, _LB9, after)
    d['title'] = f'Chapter 9, scene {n}, full-cast audio — The Unfolding: Mairee'
    d['label'] = f'Chapter 9 · Scene {n}'
    d['cfg']['gate'] = dict(heading='ENTER THE FOLD', body='Chapter 9 is for Maireean Citizens. Sign up with your email to keep listening, free.')
    d['cfg']['media'] = {'title': f'Chapter 9 · Scene {n}: {heading}', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'}
    return d
PAGES['listen/chapter-9/index.html'] = _ch9('listen/chapter-9/index.html', 1, 'Shimmercat', 'leaf',
    'Listen to the first scene of Chapter 9 of The Unfolding as a full-cast audio drama: at the Leaf, First Guardian Kirsten Strand and her squad meet Sarah Farley, who warns them that in the Delta the jungle itself is the threat, before they set out for the vurnshafts. The text follows along word by word.',
    11, '/data/drama-chapter-9.json',
    {k: _C9[k] for k in ('kirsten', 'farley', 'jimenez', 'scitter')},
    ['kirsten-strand', 'sarah-farley', 'alani-jimenez', 'jordan-axel', 'ahmed-nasr'], ['the-leaf', 'the-delta'],
    [['sc', '/assets/locations/theleaf.webp'], ['n01', L9 + 'ghillie.webp'], ['j01', C + 'alani_jimenez.webp'], ['n08', C + 'sarah_farley.webp'], ['k04', C + 'kirsten_strand.webp'],
     ['n15', L9 + 'holomap.webp'], ['n23', B + 'vurn.webp'], ['n25', B + 'vurnshaft.webp'], ['n29', B + 'shimmercat.webp'], ['n32', B + 'burr-vine.webp'], ['n33', B + 'shrieker.webp'],
     ['n36', I + 'scitter.webp'], ['n41', '/assets/locations/delta.webp'], ['k18', C + 'alani_jimenez.webp'], ['n51', B + 'shimmercat.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-9-scene-2/index.html'] = _ch9('listen/chapter-9-scene-2/index.html', 2, 'AIA', 'leaf',
    'Listen to the second scene of Chapter 9 of The Unfolding as a full-cast audio drama: the squad cuts into a fresh vurnshaft and finds a pulsing blue organ wired into the living soil, and when it breathes out, Kirsten sees something she cannot explain. The text follows along word by word.',
    10, '/data/drama-chapter-9-scene-2.json',
    {k: _C9[k] for k in ('kirsten', 'farley', 'jimenez', 'axel', 'nasr', 'scitter')},
    ['kirsten-strand', 'sarah-farley', 'jordan-axel', 'alani-jimenez', 'ahmed-nasr'], ['the-delta', 'the-leaf'],
    [['sc', L9 + 'torn-trail.webp'], ['f01', C + 'sarah_farley.webp'], ['n06', I + 'scitter.webp'], ['n09', I + 'shuv.webp'], ['a01', C + 'jordan_axel.webp'], ['n13', B + 'vurnshaft.webp'],
     ['n15', L9 + 'membrane.webp'], ['f09', L9 + 'membrane.webp'], ['n24', L9 + 'aia.webp'], ['n32', B + 'vurnshaft.webp'], ['k10', C + 'kirsten_strand.webp'], ['f10', C + 'sarah_farley.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-9-scene-3/index.html'] = _ch9('listen/chapter-9-scene-3/index.html', 3, 'Deeper in the Vurnshaft', 'leaf',
    'Listen to the closing scene of Chapter 9 of The Unfolding as a full-cast audio drama: the vurnshaft seals behind the squad, a spore storm drives them across a swamp, and the Delta claims one of their own before they shelter somewhere they should not be. The text follows along word by word.',
    12, '/data/drama-chapter-9-scene-3.json',
    {k: _C9[k] for k in ('kirsten', 'farley', 'jimenez', 'axel', 'nasr', 'scitter')},
    ['kirsten-strand', 'ahmed-nasr', 'sarah-farley', 'jordan-axel', 'alani-jimenez'], ['the-delta'],
    [['sc', B + 'vurnshaft.webp'], ['r01', C + 'ahmed_nasr.webp'], ['n06', I + 'shuv.webp'], ['n17', L9 + 'swamp-delta.webp'], ['n21', L9 + 'swamp-delta.webp'], ['n27', B + 'spore-storms.webp'],
     ['n33', L9 + 'roots.webp'], ['n37', C + 'ahmed_nasr.webp'], ['d01', L9 + 'dissolve-roots.webp'], ['k14', B + 'spore-storms.webp'], ['n42', L9 + 'roots.webp'], ['k16', C + 'kirsten_strand.webp'],
     ['n48', L9 + 'eggs.webp'], ['f05', L9 + 'eggs.webp']],
    'The story continues in Chapter 10.')

L10 = '/assets/listen/chapter-10/'
_A10 = dict(_A8, **{'westhoff': 'benjamin-westhoff', 'westhoff’s': 'benjamin-westhoff', 'carlson': 'marcus-carlson', 'carlson’s': 'marcus-carlson', 'lena': 'lena-hague', 'hague': 'lena-hague', 'farley': 'adrian-farley', 'adrian': 'adrian-farley', 'adrian’s': 'adrian-farley', 'gupta': 'rajendra-gupta', 'gupta’s': 'rajendra-gupta', 'brisinger': 'fns-brisinger', 'eyewyn': 'eyewyn-orbs'})
_N10 = {'stacey': 'Stacey Kiran', 'alistair': 'Alistair Hale', 'westhoff': 'Ben Westhoff', 'carlson': 'Marcus Carlson', 'lena': 'Lena Hague', 'adrian': 'Adrian Farley', 'gupta': 'Rajendra Gupta', 'laesa': 'Surgeon', 'crew': 'Brisinger crew'}
_LB10 = {'screen': 'comms', 'thought': 'thinking'}
_C10 = {'stacey': 'stacey-kiran', 'alistair': 'alistair-hale', 'westhoff': 'benjamin-westhoff', 'carlson': 'marcus-carlson', 'lena': 'lena-hague', 'adrian': 'adrian-farley', 'gupta': 'rajendra-gupta'}
def _ch10(path, n, heading, icon, desc, mins, data, cast, heroCast, heroPlaces, scenes, after):
    d = _ch3(path, n, heading, icon, desc, mins, data, _N10, cast, heroCast, heroPlaces, _A10, scenes, _LB10, after)
    d['title'] = f'Chapter 10, scene {n}, full-cast audio — The Unfolding: Mairee'
    d['label'] = f'Chapter 10 · Scene {n}'
    d['cfg']['gate'] = dict(heading='ENTER THE FOLD', body='Chapter 10 is for Maireean Citizens. Sign up with your email to keep listening, free.')
    d['cfg']['media'] = {'title': f'Chapter 10 · Scene {n}: {heading}', 'artist': 'S. Nyland', 'album': 'The Unfolding: Mairee — full-cast audio'}
    return d
PAGES['listen/chapter-10/index.html'] = _ch10('listen/chapter-10/index.html', 1, 'Watching the Pattern', 'stingray',
    'Listen to the first scene of Chapter 10 of The Unfolding as a full-cast audio drama: Alistair and Stacey fly the Stingray into the silent Brisinger, are hauled in by its gravity tube, and find a handful of survivors hiding from a crew that has started to think as one. The text follows along word by word.',
    17, '/data/drama-chapter-10.json',
    {k: _C10[k] for k in ('stacey', 'alistair', 'westhoff', 'carlson', 'lena', 'adrian')},
    ['stacey-kiran', 'alistair-hale', 'marcus-carlson', 'lena-hague', 'adrian-farley', 'benjamin-westhoff'], ['fns-brisinger', 'stingray'],
    [['sc', '/assets/fleet/stingray.webp'], ['n03', '/assets/fleet/brisinger.webp'], ['n04', C + 'benjamin_westhoff.webp'], ['n09', '/assets/fleet/brisinger.webp'], ['n13', '/assets/fleet/stingray.webp'],
     ['n15', L10 + 'hex-curtain.webp'], ['n24', '/assets/fleet/stingray.webp'], ['n29', L10 + 'clamp.webp'], ['n33', L10 + 'gravgrip.webp'], ['n38', L10 + 'gravgrip.webp'], ['n39', C + 'marcus_carlson.webp'],
     ['n43', L10 + 'dark-corridor.webp'], ['n49', L10 + 'storage-room.webp'], ['n52', C + 'benjamin_westhoff.webp'], ['n54', C + 'lena_hague.webp'], ['n55', C + 'adrian_farley.webp'], ['n58', L10 + 'storage-room.webp'],
     ['n62', I + 'eyewyn.webp'], ['n63', L10 + 'fungus-lump.webp'], ['n64', L10 + 'glyphs.webp'], ['n65', L10 + 'dome.webp'], ['n75', L10 + 'glyphs.webp'], ['n80', L10 + 'dome.webp'], ['n85', C + 'marcus_carlson.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-10-scene-2/index.html'] = _ch10('listen/chapter-10-scene-2/index.html', 2, 'Exploring the Vessel', 'brisinger',
    'Listen to the second scene of Chapter 10 of The Unfolding as a full-cast audio drama: Carlson leads the boarding party into the Brisinger’s Med-Bay, where the surgeons see nothing wrong with what they are doing, and in the Leisure Hall the crew turns to Alistair as one. The text follows along word by word.',
    5, '/data/drama-chapter-10-scene-2.json',
    {k: _C10[k] for k in ('stacey', 'alistair', 'carlson', 'lena', 'westhoff')},
    ['stacey-kiran', 'alistair-hale', 'marcus-carlson', 'lena-hague'], ['fns-brisinger'],
    [['sc', L10 + 'medbay-doors.webp'], ['c01', C + 'marcus_carlson.webp'], ['n07', C + 'stacey_kiran.webp'], ['n10', C + 'lena_hague.webp'], ['n11', C + 'alistair_hale.webp'],
     ['n15', B + 'shrieker.webp'], ['n17', L10 + 'glyphs.webp'], ['n19', L10 + 'dark-corridor.webp'], ['a03', C + 'alistair_hale.webp'], ['n26', C + 'lena_hague.webp']],
    'The story continues in the next scene.')

PAGES['listen/chapter-10-scene-3/index.html'] = _ch10('listen/chapter-10-scene-3/index.html', 3, 'The Spring', 'brisinger',
    'Listen to the closing scene of Chapter 10 of The Unfolding as a full-cast audio drama: in the mess hall Adrian Farley meets Captain Rajendra Gupta, whose golden eyes and thunderous claps shake the whole ship, and is offered a hand he may not be able to refuse. The text follows along word by word.',
    8, '/data/drama-chapter-10-scene-3.json',
    {k: _C10[k] for k in ('adrian', 'gupta', 'lena', 'stacey')},
    ['adrian-farley', 'rajendra-gupta', 'stacey-kiran', 'lena-hague', 'marcus-carlson'], ['fns-brisinger'],
    [['sc', L10 + 'dark-corridor.webp'], ['n01', C + 'adrian_farley.webp'], ['n05', C + 'raj_gupta.webp'], ['n11', L10 + 'golden-veins.webp'], ['n15', C + 'adrian_farley.webp'],
     ['n19', L10 + 'paste-spatter.webp'], ['n24', L10 + 'golden-veins.webp'], ['g09', L10 + 'ink-water.webp'], ['f09', C + 'adrian_farley.webp'], ['n29', C + 'raj_gupta.webp'], ['n32', L10 + 'golden-veins.webp']],
    'Chapter 10 ends here. The story continues in Chapter 11.')

TPL = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>{title}</title>
<meta name="description" content="{desc}"/>
{robots}
<link rel="icon" href="/favicon.ico" sizes="any"/>
<meta name="theme-color" content="#0d0b1c"/>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Jost:wght@300;400;500;600&family=Lexend:wght@300;400&display=swap"/>
<link rel="stylesheet" href="/css/tokens.css"/>
<link rel="stylesheet" href="/css/components.css"/>
<link rel="stylesheet" href="/css/listen.css?v={V_CSS}"/>{gate_css}
<style>
  :root {{ --frame: url(/assets/ui/frames/frame-{opener}.webp); }}
{label_css}
</style>
</head>
<body>
<div class="wrap">
  <header class="hero">
    <p class="eyebrow"><a href="/">{brand}</a> · {kind}</p>
    <div class="tu-opener tu-opener--{opener}">
      <div>
        <span class="tu-icon" data-icon="{icon}" aria-hidden="true"></span>
        <p class="tu-opener__label">{label}</p>
        <h1 class="tu-opener__title">{heading}</h1>
      </div>
    </div>
    <button class="start" id="start" type="button">{start}</button>
    <p class="hint">{hint}</p>
{pod_link}
{ep_nav}
    <div id="hero-extra"></div>
  </header>

  <main id="text" aria-live="off"></main>

  <div class="after" id="after">
{after_html}
  </div>
</div>

<button class="resume" id="resume" type="button">{b_resume}</button>

<div class="bar" role="region" aria-label="{b_region}">
  <button class="play" id="play" type="button" aria-label="{b_play}">
    <svg id="ic-play" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>
    <svg id="ic-pause" viewBox="0 0 24 24" fill="currentColor" hidden><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>
  </button>
  <div class="mid">
    <div class="now-who" id="nowwho"><span>{label}</span></div>
    <div class="track" id="track" role="slider" aria-label="{b_seek}" aria-valuemin="0" tabindex="0">
      <div class="fill" id="fill"></div><div class="knob" id="knob"></div>
    </div>
    <div class="times"><span id="tcur">0:00</span><span id="ttot">0:00</span></div>
  </div>
  <div class="side">
    <button class="chip" id="back" type="button" aria-label="{b_back}">−10s</button>
    <button class="chip" id="speed" type="button" aria-label="{b_speed}">1×</button>
    <button class="chip" id="focus" type="button" aria-pressed="false" title="{b_focus_title}">{b_focus}</button>
    <button class="chip" id="scenes" type="button" aria-pressed="true" title="{b_scenes_title}" hidden>{b_scenes}</button>
    <button class="chip" id="follow" type="button" aria-pressed="true">{b_follow}</button>
  </div>
</div>

<div class="wiki-overlay" id="wiki-overlay"><div class="wiki-popup" id="wiki-popup" role="dialog" aria-modal="true"></div></div>

<audio id="audio" preload="metadata"></audio>
{gate_js}<script>window.LISTEN = {cfg};</script>
<script src="/js/listen.js?v={V_JS}"></script>
</body>
</html>
"""

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def ver(rel):
    # content hash, so browsers fetch a fresh copy whenever the file changes
    return hashlib.sha1(open(os.path.join(root, rel.lstrip('/').split('?')[0]), 'rb').read()).hexdigest()[:8]
for path, p in PAGES.items():
    p['cfg'].setdefault('scenes', SCENES)
    p['cfg']['scenes'] = [x for x in p['cfg']['scenes'] if os.path.exists(os.path.join(root, x[1].lstrip('/')))]   # only images that are in the repo
    p['cfg']['data'] = p['cfg']['data'].split('?')[0] + '?v=' + ver(p['cfg']['data'])
    idx = next((i for i, e in enumerate(EPISODES) if e['page'] == path), None)
    prev_ep = EPISODES[idx - 1] if idx else None
    next_ep = EPISODES[idx + 1] if idx is not None and idx + 1 < len(EPISODES) else None
    p['cfg']['prev'] = {k: prev_ep[k] for k in ('href', 'label', 'title')} if prev_ep else None
    p['cfg']['next'] = {k: next_ep[k] for k in ('href', 'label', 'title')} if next_ep else None
    if p.get('bridge'):   # hand one passage over to the book narration before the next episode
        next_ep = p['bridge']; p['cfg']['next'] = dict(p['bridge'])
    nav = ''
    if idx is not None:
        groups = []   # episodes grouped by chapter: a labelled cluster of numbered dots each
        for i, e in enumerate(EPISODES):
            g = e.get('short', e['label']).split(' · ')[0]
            if not groups or groups[-1][0] != g: groups.append((g, []))
            groups[-1][1].append((i, e))
        cur_e = EPISODES[idx]
        html = []
        for g, items in groups:
            here = any(i == idx for i, _ in items)
            dots = ''.join(
                f'<li><a href="{e["href"]}"{" aria-current=\"page\"" if i == idx else ""} aria-label="{e["label"]}: {e["title"]}" data-t="{e["title"]}">'
                f'<span class="n">{i + 1:02d}</span></a></li>' for i, e in items)
            html.append(f'<li class="ep-group{" here" if here else ""}"><span class="g">{g}</span><ol>{dots}</ol></li>')
        nav = ('    <nav class="ep-steps" aria-label="Episodes"><ol class="ep-groups">' + ''.join(html) + '</ol>'
               f'<p class="ep-now"><span class="l">{cur_e.get("short", cur_e["label"])}</span><span class="t">{cur_e["title"]}</span></p>'
               '<a class="ep-all" href="/listen/">All episodes</a></nav>')
    prev_html = (f'<a class="up-prev" href="{prev_ep["href"]}" rel="prev">← {prev_ep["label"]} · {prev_ep["title"]}</a>' if prev_ep else '')
    if next_ep:
        after_html = (f'    <p class="up-label">Up next</p><p class="up-title">{next_ep["label"]} · {next_ep["title"]}</p>\n'
                      f'    <a class="up-go" href="{next_ep["href"]}{"&" if "?" in next_ep["href"] else "?"}play=1" id="next-link" rel="next">{next_ep.get("go", "Play next scene →")}</a>\n'
                      f'    <p class="up-auto" id="up-auto" hidden>Continuing in <span id="up-count">8</span> s · <button type="button" id="up-cancel">Stay here</button></p>\n'
                      f'    {prev_html}')
    elif idx is not None:
        after_html = ('    <p class="up-label">You’re all caught up</p><p class="up-title">More scenes are on the way</p>\n'
                      f'    <a class="up-go" href="/listen/">All episodes</a>\n'
                      f'    {prev_html}')
    else:
        after_html = f'    {p["after"]}<br/>\n    <a href="{p["after_link"][0]}">{p["after_link"][1]}</a>'
    pod_link = (f'    <a class="pod-link" href="{SPOTIFY}" target="_blank" rel="noopener">{SPOTIFY_SVG}<span>Also on Spotify</span></a>' if idx is not None else '')
    gate=bool(p['cfg'].get('gate'))
    out = TPL.format(V_JS=ver('js/listen.js'), gate_css=('\n<link rel="stylesheet" href="/css/fold-gate.css"/>' if gate else ''), gate_js=('<script src="/js/fold-gate.js"></script>\n' if gate else ''), V_CSS=ver('css/listen.css'), ep_nav=nav, pod_link=pod_link, after_html=after_html,
        robots=('<meta name="robots" content="noindex"/>' if idx is None else f'<link rel="canonical" href="https://the-unfolding.net/{path[:-10]}"/>'),
        lang=p['lang'], title=p['title'], desc=p['desc'], brand=p['brand'], kind=p['kind'], label=p['label'],
        heading=p['heading'], icon=p['icon'], opener=p['opener'], start=p['start'], hint=p['hint'],
        label_css='\n'.join(f"  .line[data-mode=\"{m}\"] .who::after {{ content: ' · {t}'; letter-spacing: 0.16em; opacity: .7; }}" for m, t in p['cfg']['labels'].items()),
        **{'b_' + k: v for k, v in p['bar'].items()},
        cfg=json.dumps(p['cfg'], ensure_ascii=False).replace('</', '<\\/'))
    os.makedirs(os.path.join(root, os.path.dirname(path)), exist_ok=True)
    open(os.path.join(root, path), 'w').write(out)
    print('wrote', path)


# ── /listen/ hub: every released episode, in story order ──
def mmss(sec):
    sec = int(round(sec)); return f'{sec // 60}:{sec % 60:02d}'
cards = []
for i, e in enumerate(EPISODES):
    p = PAGES[e['page']]
    d = json.load(open(os.path.join(root, p['cfg']['data'].lstrip('/').split('?')[0])))
    img = (p['cfg'].get('scenes') or [[None, '']])[0][1]
    cards.append(f"""    <li><a class="ep-card" href="{e['href']}">
      <span class="ep-img" style="background-image:url({img})"></span>
      <span class="ep-meta"><span class="ep-n">{i + 1:02d}</span><span class="ep-l">{e['label']}</span>
      <span class="ep-t">{e['title']}</span><span class="ep-d">{mmss(d['duration'])}</span></span>
      <span class="ep-play" aria-hidden="true">▶</span></a></li>""")
HUB = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Full-cast audio drama — The Unfolding: Mairee</title>
<meta name="description" content="Listen to The Unfolding by S. Nyland as a full-cast audio drama, scene by scene, with the text following along word by word. Free, with new scenes as they are finished."/>
<link rel="canonical" href="https://the-unfolding.net/listen/"/>
<meta property="og:title" content="The Unfolding — full-cast audio drama"/>
<meta property="og:description" content="A psychedelic space opera, performed by a full cast, scene by scene. Free to listen."/>
<meta property="og:image" content="https://the-unfolding.net{(PAGES[EPISODES[0]['page']]['cfg'].get('scenes') or [[0, '']])[0][1]}"/>
<link rel="icon" href="/favicon.ico" sizes="any"/>
<meta name="theme-color" content="#0d0b1c"/>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Jost:wght@300;400;500;600&family=Lexend:wght@300;400&display=swap"/>
<link rel="stylesheet" href="/css/tokens.css"/>
<link rel="stylesheet" href="/css/components.css"/>
<link rel="stylesheet" href="/css/listen.css?v={ver('css/listen.css')}"/>
<style> :root {{ --frame: url(/assets/ui/frames/frame-mechanic.webp); }} </style>
</head>
<body class="hub">
<div class="wrap">
  <header class="hero">
    <p class="eyebrow"><a href="/">The Unfolding</a> · Full-cast audio</p>
    <div class="tu-opener tu-opener--mechanic">
      <div>
        <span class="tu-icon" data-icon="o3" aria-hidden="true"></span>
        <p class="tu-opener__label">Audio drama</p>
        <h1 class="tu-opener__title">Listen to The Unfolding</h1>
      </div>
    </div>
    <p class="hub-lede">The novel, performed by a full cast, scene by scene, with music and sound, and the text following along word by word. New scenes are added as they are finished.</p>
    <a class="start" href="{EPISODES[0]['href']}">Start from the beginning</a>
    <p class="hint">Best with headphones. Each scene plays on into the next.</p>
    <a class="pod-link pod-link--big" href="{SPOTIFY}" target="_blank" rel="noopener">{SPOTIFY_SVG}<span>Follow the podcast on Spotify</span></a>
  </header>
  <main>
    <ol class="ep-list">
{chr(10).join(cards)}
    </ol>
    <div class="after hub-after">
      <p class="up-label">More scenes on the way</p>
      <p class="up-title">Can’t wait? Read ahead.</p>
      <a class="up-go" href="/reader.html">Read chapter 1 in the reader</a>
    </div>
  </main>
</div>
</body>
</html>
"""
open(os.path.join(root, 'listen/index.html'), 'w').write(HUB)
print('wrote listen/index.html')
