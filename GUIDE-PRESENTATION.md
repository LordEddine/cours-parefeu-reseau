# 🎓 GUIDE DE PRÉSENTATION - Cours Pare-feu Windows

> **⏱️ Durée totale estimée : 2h30 à 3h**  
> **🎯 Public : Étudiants en système d'exploitation**  
> **📁 Ouvrir : `index.html` dans un navigateur**

---

## 📋 AVANT DE COMMENCER (5 min avant le cours)

### Checklist technique
- [ ] Ouvrir `index.html` dans Chrome/Firefox
- [ ] Avoir WSL ouvert (Ubuntu)
- [ ] Avoir Wireshark installé (pour la démo)
- [ ] Tester que le mode sombre/clair fonctionne (bouton en haut à droite)

### Conseil important
> 💡 **Tu n'as pas besoin de tout savoir !** Si un étudiant pose une question difficile, dis : *"Bonne question, on va vérifier ça ensemble"* et cherche avec eux.

---

## 1️⃣ INTRODUCTION (15-20 min)

### Ce que tu dois expliquer

**Commence par une question au groupe :**
> *"Qui peut me dire ce qu'est un pare-feu ? À quoi ça sert ?"*

**Réponse simple à donner :**
> *"Un pare-feu, c'est comme un videur de boîte de nuit. Il contrôle qui entre et qui sort de votre ordinateur via le réseau. Il regarde chaque connexion et décide : autorisé ou bloqué."*

### Points clés à mentionner

1. **Pourquoi c'est important ?**
   - Sans pare-feu = porte ouverte aux hackers
   - Protège contre les attaques automatisées (bots)
   - Bloque les logiciels malveillants qui essaient de communiquer

2. **Analogie simple :**
   > *"Imaginez votre PC comme une maison avec 65 535 portes (les ports). Le pare-feu décide quelles portes sont ouvertes et qui peut passer."*

3. **Les prérequis montrés sur le slide :**
   - Windows 10/11 avec WSL
   - On va travailler depuis Linux (WSL) pour contrôler Windows
   - C'est une compétence pro très demandée

### 🎮 DÉMO ANIMATION INTERACTIVE (5-10 min) ⭐ NOUVEAU

> **C'est LE moment fort de l'intro ! Utilise cette animation pour captiver les étudiants.**

#### Comment utiliser l'animation

1. **Montre d'abord les statistiques en haut :**
   - Compteur "Autorisés" (vert)
   - Compteur "Bloqués" (rouge)
   - Total des paquets
   - Menaces détectées

2. **Explique le schéma visuel :**
   > *"À gauche, Internet avec différentes sources de trafic. Au milieu, le pare-feu avec ses règles. À droite, votre réseau protégé."*

3. **Clique sur "Démarrer simulation" :**
   > *"Regardez les paquets qui arrivent. Certains passent (HTTP, HTTPS, DNS), d'autres sont bloqués (Telnet, SMB)."*

4. **Montre le journal en temps réel :**
   > *"Chaque paquet est loggé. En entreprise, ces logs sont essentiels pour détecter les problèmes."*

5. **🔥 MOMENT CLÉ - Clique sur "Simuler attaque" :**
   > *"Regardez ce qui se passe quand quelqu'un essaie d'attaquer... Le pare-feu bloque tout ! Voyez comment les compteurs de menaces augmentent."*

#### Boutons disponibles

| Bouton | Ce qu'il fait | Quand l'utiliser |
|--------|---------------|------------------|
| ▶️ **Démarrer simulation** | Lance des paquets aléatoires en continu | Pour montrer le fonctionnement général |
| ⏹️ **Arrêter** | Stop la simulation | Quand tu veux expliquer |
| 📤 **Paquet autorisé** | Envoie un seul paquet qui passe | Pour montrer un cas "allowed" |
| 🚫 **Paquet bloqué** | Envoie un seul paquet bloqué | Pour montrer un cas "blocked" |
| ☠️ **Simuler attaque** | Envoie 8 paquets malveillants rapidement | **EFFET WOW !** Le pare-feu clignote rouge |
| 🎚️ **Vitesse** | Ajuste la rapidité | Ralentis pour expliquer, accélère pour l'effet |

#### Types de paquets dans la simulation

| Icône | Type | Port | Autorisé ? |
|-------|------|------|-----------|
| 🌐 | HTTP | 80 | ✅ Oui |
| 🔒 | HTTPS | 443 | ✅ Oui |
| 📡 | DNS | 53 | ✅ Oui |
| 🔑 | SSH | 22 | ✅ Oui |
| 💀 | Telnet | 23 | ❌ Non (menace) |
| 📁 | SMB | 445 | ❌ Non (menace) |
| 🖥️ | RDP | 3389 | ❌ Non |

#### Ce que tu peux dire pendant la démo

> *"Chaque seconde, des millions de paquets traversent les pare-feux du monde. Cette simulation vous montre en temps réel comment le pare-feu prend des décisions."*

> *"Remarquez que les ports 80 et 443 passent - c'est normal, c'est le web. Mais le port 445 (SMB) est bloqué. Pourquoi ? Parce que c'est une porte d'entrée classique pour les ransomwares."*

> *"Quand je clique sur 'Simuler attaque', c'est comme si un hacker scannait votre PC. Le pare-feu détecte et bloque tout immédiatement."*

### Démo rapide (interface)
- Montre le menu de navigation à gauche
- Montre la barre de progression
- Clique sur le thème sombre/clair

---

## 2️⃣ TYPES DE PARE-FEUX (15-20 min)

### Ce que tu dois expliquer

**Question d'intro :**
> *"Est-ce qu'il y a un seul type de pare-feu ou plusieurs ?"*

### Les 4 types à expliquer simplement

| Type | Explication simple | Exemple concret |
|------|-------------------|-----------------|
| **Filtrage de paquets** | *"Regarde juste l'adresse et le port, comme vérifier une carte d'identité"* | Routeur basique |
| **À état (Stateful)** | *"Se souvient des connexions. Si TU as initié la connexion, la réponse est autorisée"* | **Pare-feu Windows** |
| **Applicatif** | *"Comprend le contenu. Peut bloquer un site web spécifique"* | Proxy d'entreprise |
| **Next-Gen (NGFW)** | *"Fait tout + détecte les menaces intelligemment"* | Palo Alto, Fortinet |

**Point important à dire :**
> *"Le pare-feu Windows est un pare-feu À ÉTAT. C'est important car il autorise automatiquement les réponses aux connexions que VOUS avez initiées."*

### 🔌 Section Ports Courants (NOUVELLE VERSION DÉTAILLÉE) ⭐

> **Cette section est maintenant TRÈS complète avec les menaces pour chaque port !**

**Intro à dire :**
> *"Un port, c'est comme un numéro d'appartement dans un immeuble. L'adresse IP c'est l'immeuble, le port c'est l'appartement. Mais certains appartements sont plus dangereux que d'autres..."*

**Montre la légende en haut :**
- 🛡️ **Vert (Sécurisé)** = Protocole chiffré, relativement sûr
- ⚠️ **Orange (À surveiller)** = Peut être dangereux selon la config
- ☠️ **Rouge (Dangereux)** = JAMAIS exposer sur Internet

#### Comment présenter chaque port

**Pour chaque carte de port, tu as maintenant :**
1. **Numéro de port** + protocole (TCP/UDP)
2. **Nom du service** avec nom complet
3. **Usages légitimes** - Ce pourquoi c'est fait
4. **Menaces** - Les attaques possibles
5. **Recommandation** - Quoi faire en pratique

#### 🔴 PORTS CRITIQUES À DÉTAILLER (prends ton temps ici)

##### Port 23 - Telnet ☠️
> *"Telnet, c'est le SSH d'avant. TOUT passe en clair : vos mots de passe, vos commandes. Un hacker sur le réseau peut tout voir."*

**Anecdote Mirai (2016) :**
> *"Le botnet Mirai a infecté 600 000 caméras et routeurs en utilisant Telnet avec des mots de passe par défaut comme 'admin/admin'. Ces appareils ont ensuite attaqué Twitter, Netflix, GitHub..."*

##### Port 445 - SMB ☠️☠️☠️
> *"C'est LE port le plus dangereux de Windows. C'est par là que WannaCry et NotPetya se sont propagés."*

**Histoire WannaCry (2017) :**
> *"WannaCry a infecté 200 000 ordinateurs dans 150 pays en UNE journée. Des hôpitaux britanniques ont dû annuler des opérations. Usines Renault arrêtées. Tout ça parce que le port 445 était exposé sur Internet."*

**Chiffre choc :**
> *"NotPetya a causé 10 MILLIARDS de dollars de dégâts. Maersk (transport maritime) a perdu 300 millions en 10 jours."*

##### Port 3389 - RDP ☠️
> *"Le Bureau à distance Windows. Super pratique, mais les hackers adorent."*

**Statistique à donner :**
> *"91% des attaques ransomware en entreprise passent par RDP exposé sur Internet. Les hackers achètent des accès RDP sur le dark web pour 5-10$."*

**Conseil pro :**
> *"JAMAIS de RDP directement sur Internet. Toujours derrière un VPN ou Azure Bastion."*

#### 🟢 PORTS SÉCURISÉS À MENTIONNER

##### Port 22 - SSH ✅
> *"SSH c'est Telnet en version sécurisée. Tout est chiffré. C'est le standard pour administrer les serveurs Linux."*

##### Port 443 - HTTPS ✅
> *"Le web moderne. Le cadenas dans votre navigateur. Toutes les banques, tous les sites sérieux utilisent ce port."*

#### 💡 Utilise la recherche !
- Montre le champ de recherche en haut
- Tape "wannacry" ou "ransomware" pour filtrer
- Tape "chiffré" pour voir les ports sécurisés

#### Ce que tu peux dire en conclusion de cette section

> *"Retenez ces 3 règles d'or :*
> 1. *Port 23 (Telnet) = JAMAIS*
> 2. *Port 445 (SMB) = Uniquement en réseau local*
> 3. *Port 3389 (RDP) = Toujours derrière un VPN"*

### Mini Quiz
- Laisse les étudiants répondre au quiz interactif
- Réponse : **b) À état (stateful)**

---

## 3️⃣ PARE-FEU WINDOWS DEFENDER (20 min)

### Ce que tu dois expliquer

**Intro :**
> *"Windows a un pare-feu intégré depuis Windows XP SP2 (2004). Aujourd'hui il s'appelle Windows Defender Firewall et il est plutôt bon."*

### Architecture WFP (simplifié)

**Montre le schéma et explique :**
> *"WFP = Windows Filtering Platform. C'est le moteur sous le capot. Il intercepte TOUS les paquets réseau et applique les règles."*

**Ce qu'il faut retenir :**
- Fonctionne au niveau du kernel (très bas niveau = performant)
- Toutes les connexions passent par là

### Les 3 Profils (TRÈS IMPORTANT)

**Montre les 3 cartes et explique chacune :**

| Profil | Quand il s'active | Niveau de sécurité |
|--------|------------------|-------------------|
| **Domaine** | PC connecté à Active Directory (entreprise) | Moyen (IT contrôle) |
| **Privé** | Réseau maison/bureau de confiance | Moyen |
| **Public** | WiFi café, hôtel, aéroport | **MAXIMUM** |

**Point crucial à dire :**
> *"Quand vous vous connectez à un nouveau WiFi, Windows vous demande 'Réseau privé ou public ?'. Si vous êtes dans un café, TOUJOURS choisir PUBLIC. Ça bloque plus de choses."*

### Types de règles

**Explique simplement :**
- **Entrantes (Inbound)** = Quelqu'un essaie de se connecter À vous
- **Sortantes (Outbound)** = Vous essayez de vous connecter à quelqu'un

**Astuce pédagogique :**
> *"Pensez à votre maison : Inbound = quelqu'un sonne à la porte. Outbound = vous sortez de chez vous."*

### Démo : Simulateur de règles
- Utilise le simulateur interactif
- Montre différentes combinaisons
- Fais participer les étudiants

---

## 4️⃣ CONFIGURATION GUI (15 min)

### Ce que tu dois expliquer

**Intro :**
> *"On peut configurer le pare-feu de deux façons : graphiquement (pour découvrir) ou en ligne de commande (pour automatiser). On commence par le graphique."*

### Comment ouvrir le pare-feu

**Montre les 3 méthodes (clique sur les cartes) :**

1. `wf.msc` → Interface avancée (celle qu'on utilise)
2. `firewall.cpl` → Interface basique
3. Paramètres Windows → Pour les non-techniciens

**Conseil aux étudiants :**
> *"Retenez `wf.msc` - c'est la commande pro. Dans un entretien d'embauche, ça impressionne."*

### Interface basique vs avancée

**Montre le tableau comparatif :**
- **Basique** : On/Off, c'est tout
- **Avancée** : Règles personnalisées, logs, etc.

> *"En entreprise, on utilise TOUJOURS l'interface avancée."*

### Créer une règle (Wizard)

**Clique sur les étapes du wizard et explique :**

1. **Type** : Programme, Port, Prédéfinie, Personnalisée
2. **Programme/Port** : Quel programme ou quel port ?
3. **Action** : Autoriser ou Bloquer ?
4. **Profil** : Sur quel réseau ?
5. **Nom** : Donnez un nom clair !

**Conseil pratique :**
> *"Nommez TOUJOURS vos règles clairement. 'Règle 1' c'est nul. 'Bloquer_Telnet_Port23' c'est bien."*

### Journalisation

**Montre l'exemple de log :**
```
2024-01-15 10:30:45 DROP TCP 192.168.1.50 → 192.168.1.100 Port 445
```

> *"Les logs sont vos meilleurs amis pour comprendre ce qui se passe. Activez-les toujours en entreprise."*

---

## 5️⃣ CONFIGURATION WSL (30-40 min) ⭐ SECTION PRINCIPALE

### Ce que tu dois expliquer

**Intro :**
> *"Maintenant on passe aux choses sérieuses. On va contrôler le pare-feu Windows depuis Linux (WSL). Pourquoi ? Parce qu'en entreprise, on automatise tout avec des scripts."*

### Le principe fondamental

**POINT CLÉ à bien expliquer :**
> *"Depuis WSL, on peut appeler les programmes Windows en ajoutant `.exe`. Par exemple : `powershell.exe`, `netsh.exe`, `cmd.exe`"*

**Montre le code :**
```bash
# Depuis WSL, on appelle PowerShell Windows
powershell.exe -Command "Get-NetFirewallProfile"
```

### firewall_utils.sh (IMPORTANT)

**Explique l'intérêt :**
> *"J'ai créé un script avec des fonctions prêtes à l'emploi. Plutôt que de taper des commandes longues, vous tapez `fw_status` et ça marche."*

**Fonctions principales à montrer :**

| Fonction | Ce qu'elle fait |
|----------|----------------|
| `fw_status` | Voir si le pare-feu est activé |
| `fw_list_inbound` | Lister les règles entrantes |
| `fw_block_port 23` | Bloquer le port 23 |
| `fw_allow_port 80` | Autoriser le port 80 |
| `fw_block_ping` | Bloquer les pings |
| `fw_cleanup` | Supprimer les règles de test |

### Démo LIVE (si tu as le temps)

```bash
# 1. Ouvre WSL
# 2. Va dans le dossier du cours
cd /mnt/c/Users/Admin/Desktop/...

# 3. Charge les fonctions
source firewall_utils.sh

# 4. Teste
fw_status
fw_list_inbound | head -10
```

### Obtenir l'IP Windows depuis WSL

**Explique :**
> *"WSL et Windows ne sont pas sur la même IP. Pour tester le pare-feu Windows depuis WSL, il faut connaître l'IP de Windows."*

```bash
WINDOWS_IP=$(grep nameserver /etc/resolv.conf | awk '{print $2}')
echo $WINDOWS_IP
```

### Générateur de commandes

**Utilise l'outil interactif :**
1. Remplis les champs (nom, port, action)
2. Montre les 3 commandes générées (Bash, PowerShell, Netsh)
3. Montre le bouton "Copier"

> *"Cet outil vous aide à apprendre la syntaxe. Utilisez-le pour vos TPs."*

---

## 6️⃣ SCRIPTS DE TEST (20 min)

### Ce que tu dois expliquer

**Intro :**
> *"Maintenant qu'on sait créer des règles, comment on vérifie qu'elles fonctionnent ? Avec des scripts de test."*

### Scanner de ports

**Explique le concept :**
> *"Ce script teste plusieurs ports courants et vous dit lesquels sont ouverts ou bloqués."*

**Commande clé utilisée :**
```bash
nc -z -w 2 IP PORT  # nc = netcat, -z = scan, -w 2 = timeout 2 sec
```

### Test ICMP (Ping)

**Explique :**
> *"Le ping utilise le protocole ICMP. On peut le bloquer pour être 'invisible' sur le réseau. Ce script teste si le ping est autorisé."*

### Démo Terminal Simulé

**Utilise le terminal interactif dans le cours :**
1. Clique sur "Charger utils"
2. Clique sur "fw_status"
3. Montre la sortie simulée

> *"C'est une simulation pour comprendre. En vrai TP, vous utiliserez un vrai terminal."*

---

## 7️⃣ WIRESHARK (20-25 min)

### Ce que tu dois expliquer

**Intro :**
> *"Wireshark, c'est un microscope pour le réseau. Il capture TOUS les paquets et vous les montre. C'est l'outil #1 des administrateurs réseau."*

### Filtres essentiels

**Montre le tableau des filtres :**

| Filtre | Ce qu'il montre |
|--------|----------------|
| `ip.addr == 192.168.1.100` | Trafic vers/depuis cette IP |
| `tcp.port == 445` | Trafic SMB |
| `tcp.port == 3389` | Trafic RDP |
| `icmp` | Pings |
| `tcp.flags.reset == 1` | Connexions refusées |

### Les 3 scénarios (TRÈS IMPORTANT)

**Montre les diagrammes et explique chaque cas :**

#### Scénario 1 : Port OUVERT
```
Client → SYN → Serveur
Client ← SYN-ACK ← Serveur
Client → ACK → Serveur
✅ Connexion établie (3-way handshake complet)
```
> *"Le service tourne ET le pare-feu autorise."*

#### Scénario 2 : Port FERMÉ
```
Client → SYN → Serveur
Client ← RST-ACK ← Serveur
❌ Connexion refusée
```
> *"Le pare-feu autorise MAIS aucun service n'écoute sur ce port."*

#### Scénario 3 : Port FILTRÉ
```
Client → SYN → Pare-feu 🔥
⏱️ Timeout... pas de réponse
🚫 Bloqué silencieusement
```
> *"Le pare-feu bloque et ne répond même pas. C'est le plus sécurisé car l'attaquant ne sait pas si le port existe."*

### Démo Simulateur Handshake
- Utilise le simulateur interactif
- Montre chaque scénario
- Fais deviner aux étudiants ce qui va se passer

---

## 8️⃣ SÉCURITÉ DES DONNÉES (15 min)

### Ce que tu dois expliquer

**Intro :**
> *"Le pare-feu protège le réseau. Mais si quelqu'un vole votre disque dur physiquement ? Il faut aussi chiffrer les données."*

### Les 3 technologies

| Technologie | Protection | Utilisation |
|------------|-----------|-------------|
| **BitLocker** | Disque entier | Laptop d'entreprise |
| **EFS** | Fichiers individuels | Documents confidentiels |
| **NTFS** | Permissions d'accès | Qui peut lire/écrire |

**Conseil pratique :**
> *"Sur un laptop pro, activez TOUJOURS BitLocker. Si on vous vole votre PC, vos données restent illisibles."*

---

## 9️⃣ TRAVAUX PRATIQUES (45-60 min)

### Organisation suggérée

**TP1 - Gestion des règles (20 min)**
- Les étudiants suivent les instructions
- Tu passes dans les rangs pour aider
- Vérifie qu'ils font le nettoyage à la fin !

**TP2 - Wireshark (25 min)**
- Plus complexe, guide-les étape par étape
- Montre d'abord sur le projecteur
- Ils reproduisent ensuite

**TP3 - Script d'audit (optionnel)**
- Pour les plus avancés
- Peut être donné comme devoir

### Erreurs courantes à anticiper

| Problème | Solution |
|----------|----------|
| "La commande ne marche pas" | Vérifier qu'ils ont lancé en admin |
| "Permission denied" | Exécuter PowerShell en admin |
| "nc: command not found" | `sudo apt install netcat` |
| "Les règles ne se créent pas" | Vérifier le nom de la règle (pas d'espaces) |

---

## 🔟 QUIZ FINAL (10 min)

### Comment le faire
1. Clique sur la section Quiz
2. Les étudiants répondent individuellement
3. Corrige ensemble à la fin

### Réponses
1. b) À état (stateful)
2. c) Public
3. c) Bloquer
4. a) 3-way handshake
5. b) SYN-ACK
6. b) EFS

---

## 📝 AIDE-MÉMOIRE RAPIDE

### Si on te pose une question difficile

> *"Excellente question ! Je vais vérifier pour être sûr de te donner la bonne réponse."*

### Commandes à retenir

```bash
# Voir l'état du pare-feu
powershell.exe -Command "Get-NetFirewallProfile"

# Créer une règle de blocage
powershell.exe -Command "New-NetFirewallRule -DisplayName 'Test' -Direction Inbound -LocalPort 80 -Protocol TCP -Action Block"

# Supprimer une règle
powershell.exe -Command "Remove-NetFirewallRule -DisplayName 'Test'"
```

### Concepts clés à répéter

1. **Pare-feu = Videur** → Contrôle qui entre/sort
2. **Port = Porte numérotée** → 65 535 portes possibles
3. **Inbound = Entrant** → Quelqu'un vient vers vous
4. **Outbound = Sortant** → Vous allez vers quelqu'un
5. **Filtré ≠ Fermé** → Filtré = pare-feu bloque, Fermé = pas de service

---

## ⏱️ TIMING SUGGÉRÉ (3h de cours)

| Section | Durée | Heure (si début 9h) |
|---------|-------|---------------------|
| Introduction | 15 min | 9h00 - 9h15 |
| Types de pare-feux | 15 min | 9h15 - 9h30 |
| Pare-feu Windows | 20 min | 9h30 - 9h50 |
| Config GUI | 15 min | 9h50 - 10h05 |
| **PAUSE** | 10 min | 10h05 - 10h15 |
| Config WSL | 35 min | 10h15 - 10h50 |
| Scripts de test | 15 min | 10h50 - 11h05 |
| Wireshark | 20 min | 11h05 - 11h25 |
| **PAUSE** | 10 min | 11h25 - 11h35 |
| TPs | 45 min | 11h35 - 12h20 |
| Quiz + Questions | 10 min | 12h20 - 12h30 |

---

## 🆘 EN CAS DE PANIQUE

1. **Problème technique ?** → Passe à la section suivante, reviens plus tard
2. **Question incompréhensible ?** → Demande à l'étudiant de reformuler
3. **Tu ne sais pas ?** → "On va chercher ensemble" (Google est ton ami)
4. **Plus de temps ?** → Saute les parties optionnelles, fais les TPs essentiels

---

## ✅ CHECKLIST FIN DE COURS

- [ ] Rappeler les concepts clés (5 points ci-dessus)
- [ ] Rappeler de nettoyer les règles de test (`fw_cleanup`)
- [ ] Donner le TP3 comme devoir si pas fait
- [ ] Répondre aux dernières questions

---

> **💪 Tu vas assurer ! Le cours interactif fait la moitié du travail. Sois à l'aise de dire "je ne sais pas" et d'apprendre avec tes étudiants.**
