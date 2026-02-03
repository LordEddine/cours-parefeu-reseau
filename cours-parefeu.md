# Cours : Pare-feu Windows et Sécurité des Données

## Informations du cours

| Élément | Description |
|---------|-------------|
| **Cours** | Systèmes d'exploitation |
| **Sujet** | Pare-feu Windows et Sécurité des données |
| **Prérequis** | Protocoles réseau (ARP, ICMP, DNS), Wireshark, Scripts Bash, WSL |
| **Environnement** | Windows avec WSL (Ubuntu) |
| **Durée estimée** | 3 heures |

---

## Table des matières

1. [Introduction aux pare-feux](#1-introduction-aux-pare-feux)
2. [Le Pare-feu Windows Defender](#2-le-pare-feu-windows-defender)
3. [Configuration via l'interface graphique](#3-configuration-via-linterface-graphique)
4. [Configuration depuis WSL](#4-configuration-depuis-wsl)
5. [Scripts Bash de test et d'analyse](#5-scripts-bash-de-test-et-danalyse)
6. [Analyse avec Wireshark](#6-analyse-avec-wireshark)
7. [Sécurité des données](#7-sécurité-des-données)
8. [Travaux pratiques](#8-travaux-pratiques)

---

## 1. Introduction aux pare-feux

### 1.1 Qu'est-ce qu'un pare-feu ?

Un **pare-feu** (firewall) est un système de sécurité réseau qui surveille et contrôle le trafic réseau entrant et sortant selon des règles de sécurité prédéfinies. Il agit comme une barrière entre un réseau de confiance (votre ordinateur/réseau local) et un réseau non fiable (Internet).

### 1.2 Types de pare-feux

```
┌─────────────────────────────────────────────────────────────────┐
│                    TYPES DE PARE-FEUX                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Pare-feu à filtrage de paquets (Packet Filtering)          │
│     └── Examine les en-têtes des paquets (IP, port, protocole) │
│                                                                 │
│  2. Pare-feu à état (Stateful Firewall)                        │
│     └── Suit l'état des connexions actives                     │
│                                                                 │
│  3. Pare-feu applicatif (Application Layer)                    │
│     └── Inspecte le contenu des paquets (couche 7)            │
│                                                                 │
│  4. Pare-feu de nouvelle génération (NGFW)                     │
│     └── Combine toutes les fonctionnalités + IDS/IPS           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 1.3 Le modèle de filtrage

Le filtrage s'effectue selon plusieurs critères :

| Critère | Description | Exemple |
|---------|-------------|---------|
| **Adresse IP source** | D'où vient le paquet | 192.168.1.100 |
| **Adresse IP destination** | Où va le paquet | 8.8.8.8 |
| **Port source** | Port de l'application émettrice | 54321 |
| **Port destination** | Port du service demandé | 80, 443, 22 |
| **Protocole** | Type de communication | TCP, UDP, ICMP |
| **Direction** | Sens du trafic | Entrant/Sortant |

### 1.4 Ports courants à connaître

```
┌────────────────────────────────────────────────────┐
│              PORTS IMPORTANTS                       │
├──────────┬─────────────────────────────────────────┤
│ Port     │ Service                                 │
├──────────┼─────────────────────────────────────────┤
│ 20-21    │ FTP (transfert de fichiers)            │
│ 22       │ SSH (accès distant sécurisé)           │
│ 23       │ Telnet (accès distant non sécurisé)    │
│ 25       │ SMTP (envoi d'emails)                  │
│ 53       │ DNS (résolution de noms)               │
│ 80       │ HTTP (web non sécurisé)                │
│ 443      │ HTTPS (web sécurisé)                   │
│ 445      │ SMB (partage Windows)                  │
│ 3389     │ RDP (Bureau à distance Windows)        │
│ 3306     │ MySQL                                   │
│ 5432     │ PostgreSQL                              │
└──────────┴─────────────────────────────────────────┘
```

---

## 2. Le Pare-feu Windows Defender

### 2.1 Architecture

Le pare-feu Windows Defender est un **pare-feu à état** intégré à Windows depuis Windows XP SP2. Il utilise le **Windows Filtering Platform (WFP)** pour intercepter les paquets réseau.

```
┌─────────────────────────────────────────────────────────────────┐
│                     ARCHITECTURE WFP                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Applications                                                   │
│        │                                                         │
│        ▼                                                         │
│   ┌─────────────────────────────────────────────┐               │
│   │           Windows Filtering Platform         │               │
│   │  ┌─────────────────────────────────────┐    │               │
│   │  │         Filter Engine               │    │               │
│   │  │  ┌─────────┐  ┌─────────────────┐  │    │               │
│   │  │  │ Règles  │  │ Classification  │  │    │               │
│   │  │  │ Filtrage│  │    Paquets      │  │    │               │
│   │  │  └─────────┘  └─────────────────┘  │    │               │
│   │  └─────────────────────────────────────┘    │               │
│   └─────────────────────────────────────────────┘               │
│        │                                                         │
│        ▼                                                         │
│   Pilotes réseau (NDIS)                                         │
│        │                                                         │
│        ▼                                                         │
│   Carte réseau                                                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Les trois profils de réseau

Windows utilise trois profils de pare-feu selon le type de réseau :

| Profil | Description | Niveau de sécurité |
|--------|-------------|-------------------|
| **Domaine** | Réseau d'entreprise avec Active Directory | Moyen |
| **Privé** | Réseau domestique ou de confiance | Moyen |
| **Public** | Réseau public (café, aéroport) | Élevé |

```
┌─────────────────────────────────────────────────────────┐
│                  PROFILS DE PARE-FEU                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│   DOMAINE          PRIVÉ            PUBLIC              │
│   ┌──────┐        ┌──────┐        ┌──────┐             │
│   │ 🏢  │        │ 🏠  │        │ ☕  │             │
│   │      │        │      │        │      │             │
│   │ AD   │        │ Home │        │ WiFi │             │
│   └──────┘        └──────┘        └──────┘             │
│                                                         │
│   Partage: ✓      Partage: ✓      Partage: ✗          │
│   Découverte: ✓   Découverte: ✓   Découverte: ✗       │
│   RDP: ✓          RDP: Config     RDP: ✗              │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 2.3 Types de règles

Le pare-feu Windows gère deux types de règles :

**Règles entrantes (Inbound Rules)** : Contrôlent le trafic qui arrive vers votre ordinateur.

**Règles sortantes (Outbound Rules)** : Contrôlent le trafic qui part de votre ordinateur.

Chaque règle peut avoir trois actions :
- **Autoriser (Allow)** : Le trafic est accepté
- **Bloquer (Block)** : Le trafic est rejeté
- **Autoriser si sécurisé (Allow if secure)** : Nécessite IPSec

---

## 3. Configuration via l'interface graphique

### 3.1 Accéder au pare-feu

Plusieurs méthodes pour accéder aux paramètres du pare-feu :

```
Méthode 1 : Panneau de configuration
─────────────────────────────────────
Panneau de configuration → Système et sécurité → Pare-feu Windows Defender

Méthode 2 : Paramètres Windows
──────────────────────────────
Paramètres → Confidentialité et sécurité → Sécurité Windows → Pare-feu

Méthode 3 : Exécuter (Win+R)
────────────────────────────
wf.msc          → Console avancée du pare-feu
firewall.cpl    → Interface basique
```

### 3.2 Interface de base vs Interface avancée

```
┌─────────────────────────────────────────────────────────────────┐
│              INTERFACE DE BASE (firewall.cpl)                   │
├─────────────────────────────────────────────────────────────────┤
│  - Activer/Désactiver le pare-feu                              │
│  - Autoriser une application                                    │
│  - Paramètres de notification                                   │
│  - Restaurer les paramètres par défaut                         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              INTERFACE AVANCÉE (wf.msc)                         │
├─────────────────────────────────────────────────────────────────┤
│  - Règles entrantes détaillées                                 │
│  - Règles sortantes détaillées                                 │
│  - Règles de sécurité de connexion (IPSec)                    │
│  - Surveillance et journalisation                              │
│  - Importation/Exportation de règles                          │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Créer une règle entrante (exemple GUI)

**Scénario** : Bloquer les ping ICMP entrants

```
Étapes dans wf.msc :
────────────────────
1. Clic droit sur "Règles de trafic entrant"
2. "Nouvelle règle..."
3. Type de règle : Personnalisée
4. Programme : Tous les programmes
5. Protocole : ICMPv4
6. Paramètres ICMP : Types spécifiques → Echo Request
7. Étendue : Toutes les adresses IP
8. Action : Bloquer la connexion
9. Profils : Cocher tous (Domaine, Privé, Public)
10. Nom : "Bloquer Ping ICMP"
```

### 3.4 Journalisation du pare-feu

Pour activer la journalisation :

```
wf.msc → Propriétés du pare-feu Windows Defender
         → Onglet du profil souhaité
         → Section Journalisation → Personnaliser

Emplacement par défaut du journal :
%systemroot%\system32\LogFiles\Firewall\pfirewall.log
```

Format du journal :
```
#Fields: date time action protocol src-ip dst-ip src-port dst-port size tcpflags tcpsyn tcpack tcpwin icmptype icmpcode info path

2024-01-15 10:30:45 DROP TCP 192.168.1.50 192.168.1.100 54321 445 0 - - - - - - RECEIVE
2024-01-15 10:30:46 ALLOW UDP 192.168.1.100 8.8.8.8 55555 53 0 - - - - - - SEND
```

---

## 4. Configuration depuis WSL

### 4.1 Principe : Appeler les commandes Windows depuis WSL

Depuis WSL, on peut exécuter des commandes Windows en utilisant `.exe` :

```bash
# Appeler PowerShell depuis WSL
powershell.exe -Command "Get-NetFirewallProfile"

# Appeler cmd depuis WSL
cmd.exe /c "netsh advfirewall show allprofiles"

# Appeler directement netsh
netsh.exe advfirewall show allprofiles
```

### 4.2 Script Bash : Fonctions utilitaires pour le pare-feu

```bash
#!/bin/bash
# Fichier: firewall_utils.sh
# Description: Fonctions utilitaires pour gérer le pare-feu Windows depuis WSL
# Usage: source firewall_utils.sh

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# ============================================
# FONCTIONS DE CONSULTATION
# ============================================

# Afficher l'état des profils du pare-feu
fw_status() {
    echo -e "${CYAN}=== État du pare-feu Windows ===${NC}"
    powershell.exe -Command "
        Get-NetFirewallProfile | ForEach-Object {
            Write-Host \"Profil \$(\$_.Name): \" -NoNewline
            if (\$_.Enabled) {
                Write-Host 'ACTIF' -ForegroundColor Green
            } else {
                Write-Host 'DÉSACTIVÉ' -ForegroundColor Red
            }
        }
    "
}

# Lister les règles entrantes actives
fw_list_inbound() {
    echo -e "${CYAN}=== Règles entrantes actives ===${NC}"
    powershell.exe -Command "
        Get-NetFirewallRule -Direction Inbound -Enabled True | 
        Select-Object -First 20 DisplayName, Action |
        Format-Table -AutoSize
    "
}

# Lister les règles sortantes actives
fw_list_outbound() {
    echo -e "${CYAN}=== Règles sortantes actives ===${NC}"
    powershell.exe -Command "
        Get-NetFirewallRule -Direction Outbound -Enabled True | 
        Select-Object -First 20 DisplayName, Action |
        Format-Table -AutoSize
    "
}

# Rechercher une règle par nom
fw_search() {
    local search_term=$1
    if [ -z "$search_term" ]; then
        echo "Usage: fw_search <terme>"
        return 1
    fi
    echo -e "${CYAN}=== Recherche: $search_term ===${NC}"
    powershell.exe -Command "
        Get-NetFirewallRule | Where-Object {\$_.DisplayName -like '*$search_term*'} |
        Select-Object DisplayName, Direction, Action, Enabled |
        Format-Table -AutoSize
    "
}

# Voir les ports en écoute
fw_listening_ports() {
    echo -e "${CYAN}=== Ports en écoute ===${NC}"
    powershell.exe -Command "
        Get-NetTCPConnection -State Listen | 
        Select-Object LocalAddress, LocalPort, OwningProcess |
        Sort-Object LocalPort |
        Format-Table -AutoSize
    "
}

# ============================================
# FONCTIONS DE CRÉATION DE RÈGLES
# ============================================

# Bloquer un port entrant
fw_block_port() {
    local port=$1
    local protocol=${2:-TCP}
    local name=${3:-"WSL_Block_Port_$port"}
    
    if [ -z "$port" ]; then
        echo "Usage: fw_block_port <port> [protocol] [name]"
        echo "Exemple: fw_block_port 23 TCP Bloquer_Telnet"
        return 1
    fi
    
    echo -e "${YELLOW}Création de la règle: $name${NC}"
    powershell.exe -Command "
        New-NetFirewallRule -DisplayName '$name' \
            -Direction Inbound \
            -LocalPort $port \
            -Protocol $protocol \
            -Action Block
    "
    echo -e "${GREEN}Règle créée!${NC}"
}

# Autoriser un port entrant
fw_allow_port() {
    local port=$1
    local protocol=${2:-TCP}
    local name=${3:-"WSL_Allow_Port_$port"}
    
    if [ -z "$port" ]; then
        echo "Usage: fw_allow_port <port> [protocol] [name]"
        return 1
    fi
    
    echo -e "${YELLOW}Création de la règle: $name${NC}"
    powershell.exe -Command "
        New-NetFirewallRule -DisplayName '$name' \
            -Direction Inbound \
            -LocalPort $port \
            -Protocol $protocol \
            -Action Allow
    "
    echo -e "${GREEN}Règle créée!${NC}"
}

# Bloquer une adresse IP
fw_block_ip() {
    local ip=$1
    local name=${2:-"WSL_Block_IP_$ip"}
    
    if [ -z "$ip" ]; then
        echo "Usage: fw_block_ip <adresse_ip> [name]"
        return 1
    fi
    
    echo -e "${YELLOW}Blocage de l'IP: $ip${NC}"
    powershell.exe -Command "
        New-NetFirewallRule -DisplayName '$name' \
            -Direction Inbound \
            -RemoteAddress $ip \
            -Action Block
    "
    echo -e "${GREEN}IP bloquée!${NC}"
}

# Bloquer le ping ICMP
fw_block_ping() {
    echo -e "${YELLOW}Blocage du ping ICMP...${NC}"
    powershell.exe -Command "
        New-NetFirewallRule -DisplayName 'WSL_Block_Ping' \
            -Direction Inbound \
            -Protocol ICMPv4 \
            -IcmpType 8 \
            -Action Block
    "
    echo -e "${GREEN}Ping bloqué!${NC}"
}

# Autoriser le ping ICMP
fw_allow_ping() {
    echo -e "${YELLOW}Autorisation du ping ICMP...${NC}"
    powershell.exe -Command "
        New-NetFirewallRule -DisplayName 'WSL_Allow_Ping' \
            -Direction Inbound \
            -Protocol ICMPv4 \
            -IcmpType 8 \
            -Action Allow
    "
    echo -e "${GREEN}Ping autorisé!${NC}"
}

# ============================================
# FONCTIONS DE GESTION DES RÈGLES
# ============================================

# Supprimer une règle par nom
fw_delete_rule() {
    local name=$1
    if [ -z "$name" ]; then
        echo "Usage: fw_delete_rule <nom_règle>"
        return 1
    fi
    
    echo -e "${YELLOW}Suppression de la règle: $name${NC}"
    powershell.exe -Command "Remove-NetFirewallRule -DisplayName '$name'"
    echo -e "${GREEN}Règle supprimée!${NC}"
}

# Activer une règle
fw_enable_rule() {
    local name=$1
    if [ -z "$name" ]; then
        echo "Usage: fw_enable_rule <nom_règle>"
        return 1
    fi
    
    powershell.exe -Command "Enable-NetFirewallRule -DisplayName '$name'"
    echo -e "${GREEN}Règle activée: $name${NC}"
}

# Désactiver une règle
fw_disable_rule() {
    local name=$1
    if [ -z "$name" ]; then
        echo "Usage: fw_disable_rule <nom_règle>"
        return 1
    fi
    
    powershell.exe -Command "Disable-NetFirewallRule -DisplayName '$name'"
    echo -e "${YELLOW}Règle désactivée: $name${NC}"
}

# Supprimer toutes les règles créées par nos scripts (préfixe WSL_)
fw_cleanup() {
    echo -e "${YELLOW}Suppression des règles WSL_*...${NC}"
    powershell.exe -Command "
        Get-NetFirewallRule -DisplayName 'WSL_*' | Remove-NetFirewallRule
    "
    echo -e "${GREEN}Nettoyage terminé!${NC}"
}

# ============================================
# FONCTIONS NETSH (Alternative)
# ============================================

# Afficher l'état avec netsh
fw_status_netsh() {
    echo -e "${CYAN}=== État du pare-feu (netsh) ===${NC}"
    netsh.exe advfirewall show allprofiles state
}

# Activer le pare-feu (tous les profils)
fw_enable_all() {
    echo -e "${YELLOW}Activation du pare-feu...${NC}"
    netsh.exe advfirewall set allprofiles state on
    echo -e "${GREEN}Pare-feu activé!${NC}"
}

# Désactiver le pare-feu (tous les profils) - ATTENTION!
fw_disable_all() {
    echo -e "${RED}ATTENTION: Désactivation du pare-feu!${NC}"
    read -p "Êtes-vous sûr? (oui/non): " confirm
    if [ "$confirm" = "oui" ]; then
        netsh.exe advfirewall set allprofiles state off
        echo -e "${RED}Pare-feu désactivé!${NC}"
    else
        echo "Annulé."
    fi
}

# Exporter la configuration
fw_export() {
    local file=${1:-"firewall_backup.wfw"}
    echo -e "${YELLOW}Exportation vers: $file${NC}"
    netsh.exe advfirewall export "$file"
    echo -e "${GREEN}Configuration exportée!${NC}"
}

# Importer une configuration
fw_import() {
    local file=$1
    if [ -z "$file" ]; then
        echo "Usage: fw_import <fichier.wfw>"
        return 1
    fi
    echo -e "${YELLOW}Importation de: $file${NC}"
    netsh.exe advfirewall import "$file"
    echo -e "${GREEN}Configuration importée!${NC}"
}

# ============================================
# AIDE
# ============================================

fw_help() {
    echo -e "${CYAN}========================================${NC}"
    echo -e "${CYAN}   FONCTIONS PARE-FEU WINDOWS (WSL)${NC}"
    echo -e "${CYAN}========================================${NC}"
    echo ""
    echo -e "${YELLOW}CONSULTATION:${NC}"
    echo "  fw_status              - État des profils"
    echo "  fw_list_inbound        - Règles entrantes"
    echo "  fw_list_outbound       - Règles sortantes"
    echo "  fw_search <terme>      - Rechercher une règle"
    echo "  fw_listening_ports     - Ports en écoute"
    echo ""
    echo -e "${YELLOW}CRÉATION DE RÈGLES:${NC}"
    echo "  fw_block_port <port>   - Bloquer un port"
    echo "  fw_allow_port <port>   - Autoriser un port"
    echo "  fw_block_ip <ip>       - Bloquer une IP"
    echo "  fw_block_ping          - Bloquer le ping"
    echo "  fw_allow_ping          - Autoriser le ping"
    echo ""
    echo -e "${YELLOW}GESTION:${NC}"
    echo "  fw_delete_rule <nom>   - Supprimer une règle"
    echo "  fw_enable_rule <nom>   - Activer une règle"
    echo "  fw_disable_rule <nom>  - Désactiver une règle"
    echo "  fw_cleanup             - Supprimer règles WSL_*"
    echo ""
    echo -e "${YELLOW}NETSH:${NC}"
    echo "  fw_status_netsh        - État (netsh)"
    echo "  fw_enable_all          - Activer pare-feu"
    echo "  fw_disable_all         - Désactiver pare-feu"
    echo "  fw_export [fichier]    - Exporter config"
    echo "  fw_import <fichier>    - Importer config"
    echo ""
}

# Message de chargement
echo -e "${GREEN}Fonctions pare-feu chargées! Tapez 'fw_help' pour l'aide.${NC}"
```

### 4.3 Utilisation des fonctions

```bash
# Charger les fonctions
source firewall_utils.sh

# Voir l'état du pare-feu
fw_status

# Lister les règles entrantes
fw_list_inbound

# Bloquer le port Telnet (23)
fw_block_port 23 TCP "Bloquer_Telnet"

# Bloquer le ping
fw_block_ping

# Rechercher une règle
fw_search "Chrome"

# Nettoyer les règles de test
fw_cleanup
```

### 4.4 Obtenir l'adresse IP de Windows depuis WSL

```bash
#!/bin/bash
# Fichier: get_windows_ip.sh
# Obtient l'adresse IP de l'hôte Windows

# Méthode 1: Via /etc/resolv.conf (fonctionne dans la plupart des cas)
get_windows_ip_resolv() {
    grep nameserver /etc/resolv.conf | awk '{print $2}'
}

# Méthode 2: Via la route par défaut
get_windows_ip_route() {
    ip route | grep default | awk '{print $3}'
}

# Méthode 3: Via ipconfig de Windows
get_windows_ip_ipconfig() {
    powershell.exe -Command "
        (Get-NetIPAddress -AddressFamily IPv4 | 
         Where-Object {(\$_.InterfaceAlias -notlike '*Loopback*') -and 
                      (\$_.InterfaceAlias -notlike '*WSL*')} | 
         Select-Object -First 1).IPAddress
    " | tr -d '\r'
}

echo "=== Adresses IP Windows ==="
echo "Via resolv.conf: $(get_windows_ip_resolv)"
echo "Via route:       $(get_windows_ip_route)"
echo "Via ipconfig:    $(get_windows_ip_ipconfig)"

# Exporter pour utilisation dans d'autres scripts
export WINDOWS_IP=$(get_windows_ip_resolv)
echo ""
echo "Variable exportée: WINDOWS_IP=$WINDOWS_IP"
```

---

## 5. Scripts Bash de test et d'analyse

### 5.1 Script : Scanner de ports

```bash
#!/bin/bash
# Fichier: scanner_ports.sh
# Description: Scanner de ports pour tester le pare-feu Windows
# Usage: ./scanner_ports.sh [IP_CIBLE]

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# Obtenir l'IP Windows si non spécifiée
if [ -z "$1" ]; then
    TARGET=$(grep nameserver /etc/resolv.conf | awk '{print $2}')
    echo -e "${YELLOW}IP cible non spécifiée, utilisation de l'hôte Windows: $TARGET${NC}"
else
    TARGET=$1
fi

# Ports courants à tester
declare -A PORTS=(
    [21]="FTP"
    [22]="SSH"
    [23]="Telnet"
    [25]="SMTP"
    [53]="DNS"
    [80]="HTTP"
    [135]="RPC"
    [139]="NetBIOS"
    [443]="HTTPS"
    [445]="SMB"
    [3389]="RDP"
    [5985]="WinRM-HTTP"
    [5986]="WinRM-HTTPS"
    [8080]="HTTP-Alt"
)

echo -e "${CYAN}==========================================${NC}"
echo -e "${CYAN}     Scanner de ports - Test pare-feu${NC}"
echo -e "${CYAN}==========================================${NC}"
echo -e "Cible: ${GREEN}$TARGET${NC}"
echo -e "Date: $(date)"
echo -e "${CYAN}------------------------------------------${NC}"

# Compteurs
OPEN=0
CLOSED=0

# Fonction de test avec timeout
test_port() {
    local port=$1
    local service=$2
    local timeout=2
    
    # Test avec timeout et /dev/tcp ou nc
    if command -v nc &> /dev/null; then
        nc -z -w $timeout $TARGET $port 2>/dev/null
    else
        (echo >/dev/tcp/$TARGET/$port) 2>/dev/null
    fi
    
    if [ $? -eq 0 ]; then
        echo -e "Port ${GREEN}$port${NC}/tcp ($service): ${GREEN}OUVERT${NC}"
        return 0
    else
        echo -e "Port ${RED}$port${NC}/tcp ($service): ${RED}FERMÉ/FILTRÉ${NC}"
        return 1
    fi
}

# Scanner chaque port
for port in "${!PORTS[@]}"; do
    if test_port $port "${PORTS[$port]}"; then
        ((OPEN++))
    else
        ((CLOSED++))
    fi
done | sort -t'/' -k1 -n

echo -e "${CYAN}------------------------------------------${NC}"
echo -e "${CYAN}              RÉSUMÉ${NC}"
echo -e "${CYAN}------------------------------------------${NC}"
echo -e "Ports ouverts:        ${GREEN}$OPEN${NC}"
echo -e "Ports fermés/filtrés: ${RED}$CLOSED${NC}"
echo -e "${CYAN}==========================================${NC}"
```

### 5.2 Script : Test ICMP complet

```bash
#!/bin/bash
# Fichier: test_icmp.sh
# Description: Test ICMP complet pour vérifier le pare-feu
# Usage: ./test_icmp.sh [IP_CIBLE]

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# IP cible
if [ -z "$1" ]; then
    TARGET=$(grep nameserver /etc/resolv.conf | awk '{print $2}')
else
    TARGET=$1
fi

echo -e "${CYAN}==========================================${NC}"
echo -e "${CYAN}     Test ICMP - Analyse du pare-feu${NC}"
echo -e "${CYAN}==========================================${NC}"
echo -e "Cible: ${GREEN}$TARGET${NC}"
echo -e "Date: $(date)"
echo -e "${CYAN}------------------------------------------${NC}"

# Test 1: Ping standard
echo -e "\n${YELLOW}[Test 1]${NC} Ping standard (Echo Request/Reply)"
echo "Commande: ping -c 4 $TARGET"
echo -e "${CYAN}------------------------------------------${NC}"

if ping -c 4 -W 2 $TARGET; then
    PING_RESULT="${GREEN}AUTORISÉ${NC}"
    PING_OK=true
else
    PING_RESULT="${RED}BLOQUÉ${NC}"
    PING_OK=false
fi

echo -e "\nRésultat: $PING_RESULT"

# Test 2: Différentes tailles de paquets
echo -e "\n${YELLOW}[Test 2]${NC} Test avec différentes tailles"
echo -e "${CYAN}------------------------------------------${NC}"

for size in 56 128 512 1024 1472; do
    echo -n "Paquet de $size octets: "
    if ping -c 1 -W 2 -s $size $TARGET &>/dev/null; then
        echo -e "${GREEN}OK${NC}"
    else
        echo -e "${RED}BLOQUÉ${NC}"
    fi
done

# Test 3: Ping flood (limité)
echo -e "\n${YELLOW}[Test 3]${NC} Ping rapide (10 paquets)"
echo -e "${CYAN}------------------------------------------${NC}"
echo "Commande: ping -c 10 -i 0.2 $TARGET"

ping -c 10 -i 0.2 -W 1 $TARGET 2>/dev/null | tail -3

# Test 4: Traceroute
echo -e "\n${YELLOW}[Test 4]${NC} Traceroute (5 sauts max)"
echo -e "${CYAN}------------------------------------------${NC}"

if command -v traceroute &> /dev/null; then
    traceroute -m 5 -w 2 $TARGET 2>&1
else
    echo "traceroute non installé."
    echo "Installation: sudo apt install traceroute"
fi

# Test 5: MTU Discovery
echo -e "\n${YELLOW}[Test 5]${NC} Découverte MTU"
echo -e "${CYAN}------------------------------------------${NC}"

MTU_FOUND=false
for mtu in 1500 1472 1400 1200 1000 576; do
    if ping -c 1 -W 2 -M do -s $((mtu - 28)) $TARGET &>/dev/null; then
        echo -e "MTU maximal: ${GREEN}$mtu${NC}"
        MTU_FOUND=true
        break
    fi
done

if ! $MTU_FOUND; then
    echo -e "${RED}Impossible de déterminer le MTU (ICMP bloqué?)${NC}"
fi

# Résumé
echo -e "\n${CYAN}==========================================${NC}"
echo -e "${CYAN}              RÉSUMÉ${NC}"
echo -e "${CYAN}==========================================${NC}"
echo -e "ICMP Echo Request: $PING_RESULT"

if $PING_OK; then
    echo -e "Le pare-feu Windows ${GREEN}autorise${NC} les pings."
    echo "Pour bloquer: fw_block_ping (depuis firewall_utils.sh)"
else
    echo -e "Le pare-feu Windows ${RED}bloque${NC} les pings."
    echo "Pour autoriser: fw_allow_ping (depuis firewall_utils.sh)"
fi
echo -e "${CYAN}==========================================${NC}"
```

### 5.3 Script : Test de services Windows

```bash
#!/bin/bash
# Fichier: test_services.sh
# Description: Teste les services Windows courants
# Usage: ./test_services.sh [IP_CIBLE]

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# IP cible
if [ -z "$1" ]; then
    TARGET=$(grep nameserver /etc/resolv.conf | awk '{print $2}')
else
    TARGET=$1
fi

LOGFILE="services_test_$(date +%Y%m%d_%H%M%S).log"

log() {
    echo -e "$1" | tee -a $LOGFILE
}

log "${CYAN}==========================================${NC}"
log "${CYAN}   Test des services Windows${NC}"
log "${CYAN}==========================================${NC}"
log "Cible: $TARGET"
log "Date: $(date)"
log "Log: $LOGFILE"
log "${CYAN}------------------------------------------${NC}"

# Test 1: SMB (Partage de fichiers)
log "\n${YELLOW}[1] SMB - Partage de fichiers (Port 445)${NC}"
log "${CYAN}------------------------------------------${NC}"

if nc -z -w 3 $TARGET 445 2>/dev/null; then
    log "Port 445: ${GREEN}OUVERT${NC}"
    
    # Tenter d'énumérer les partages
    if command -v smbclient &> /dev/null; then
        log "Tentative d'énumération des partages..."
        smbclient -L $TARGET -N 2>&1 | head -15 | tee -a $LOGFILE
    else
        log "smbclient non installé (sudo apt install smbclient)"
    fi
else
    log "Port 445: ${RED}FERMÉ/FILTRÉ${NC}"
fi

# Test 2: RDP (Bureau à distance)
log "\n${YELLOW}[2] RDP - Bureau à distance (Port 3389)${NC}"
log "${CYAN}------------------------------------------${NC}"

if nc -z -w 3 $TARGET 3389 2>/dev/null; then
    log "Port 3389: ${GREEN}OUVERT${NC}"
    log "Le Bureau à distance est accessible."
else
    log "Port 3389: ${RED}FERMÉ/FILTRÉ${NC}"
fi

# Test 3: WinRM (Administration à distance)
log "\n${YELLOW}[3] WinRM - Administration à distance${NC}"
log "${CYAN}------------------------------------------${NC}"

for port in 5985 5986; do
    if nc -z -w 3 $TARGET $port 2>/dev/null; then
        log "Port $port: ${GREEN}OUVERT${NC}"
    else
        log "Port $port: ${RED}FERMÉ/FILTRÉ${NC}"
    fi
done

# Test 4: HTTP/HTTPS (IIS ou autre serveur web)
log "\n${YELLOW}[4] HTTP/HTTPS - Serveur web${NC}"
log "${CYAN}------------------------------------------${NC}"

for port in 80 443 8080; do
    if nc -z -w 3 $TARGET $port 2>/dev/null; then
        log "Port $port: ${GREEN}OUVERT${NC}"
        
        # Tenter de récupérer les en-têtes
        if [ $port -eq 443 ]; then
            curl -sI -k --connect-timeout 3 https://$TARGET 2>/dev/null | head -5 | tee -a $LOGFILE
        else
            curl -sI --connect-timeout 3 http://$TARGET:$port 2>/dev/null | head -5 | tee -a $LOGFILE
        fi
    else
        log "Port $port: ${RED}FERMÉ/FILTRÉ${NC}"
    fi
done

# Test 5: DNS
log "\n${YELLOW}[5] DNS (Port 53)${NC}"
log "${CYAN}------------------------------------------${NC}"

# Test TCP
if nc -z -w 3 $TARGET 53 2>/dev/null; then
    log "Port 53/TCP: ${GREEN}OUVERT${NC}"
else
    log "Port 53/TCP: ${RED}FERMÉ/FILTRÉ${NC}"
fi

# Test UDP avec nslookup
log "Test de résolution DNS..."
if nslookup google.com $TARGET &>/dev/null; then
    log "DNS via $TARGET: ${GREEN}Fonctionnel${NC}"
else
    log "DNS via $TARGET: ${RED}Non fonctionnel${NC}"
fi

# Test 6: NetBIOS
log "\n${YELLOW}[6] NetBIOS (Ports 137-139)${NC}"
log "${CYAN}------------------------------------------${NC}"

for port in 137 138 139; do
    if nc -z -w 3 $TARGET $port 2>/dev/null; then
        log "Port $port: ${GREEN}OUVERT${NC}"
    else
        log "Port $port: ${RED}FERMÉ/FILTRÉ${NC}"
    fi
done

# Résumé
log "\n${CYAN}==========================================${NC}"
log "${CYAN}              RÉSUMÉ${NC}"
log "${CYAN}==========================================${NC}"
log "Résultats enregistrés dans: $LOGFILE"
log "${CYAN}==========================================${NC}"
```

### 5.4 Script : Générateur de trafic interactif

```bash
#!/bin/bash
# Fichier: generateur_trafic.sh
# Description: Génère différents types de trafic pour tester le pare-feu
# Usage: ./generateur_trafic.sh [IP_CIBLE]

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# IP cible
if [ -z "$1" ]; then
    TARGET=$(grep nameserver /etc/resolv.conf | awk '{print $2}')
else
    TARGET=$1
fi

clear
echo -e "${CYAN}==========================================${NC}"
echo -e "${CYAN}    Générateur de trafic réseau${NC}"
echo -e "${CYAN}==========================================${NC}"
echo -e "${RED}ATTENTION: Utilisez uniquement sur des${NC}"
echo -e "${RED}machines que vous êtes autorisé à tester!${NC}"
echo -e "${CYAN}==========================================${NC}"
echo -e "Cible: ${GREEN}$TARGET${NC}"
echo ""

while true; do
    echo -e "\n${YELLOW}=== MENU ===${NC}"
    echo "1. Ping flood (50 paquets ICMP)"
    echo "2. Scan de ports TCP (1-100)"
    echo "3. Scan de ports TCP (ports courants)"
    echo "4. Requêtes HTTP répétées"
    echo "5. Requêtes DNS multiples"
    echo "6. Test de connexion Telnet (port 23)"
    echo "7. Test de connexion SSH (port 22)"
    echo "8. Test SMB (port 445)"
    echo "9. Test personnalisé (choisir le port)"
    echo "0. Quitter"
    echo ""
    read -p "Votre choix (0-9): " choice
    
    case $choice in
        1)
            echo -e "\n${YELLOW}[ICMP Flood]${NC} Envoi de 50 pings..."
            ping -c 50 -i 0.1 $TARGET
            echo -e "${GREEN}Terminé.${NC}"
            ;;
        2)
            echo -e "\n${YELLOW}[TCP Scan]${NC} Scan des ports 1-100..."
            for port in $(seq 1 100); do
                if nc -z -w 1 $TARGET $port 2>/dev/null; then
                    echo -e "Port $port: ${GREEN}OUVERT${NC}"
                fi
            done
            echo -e "${GREEN}Terminé.${NC}"
            ;;
        3)
            echo -e "\n${YELLOW}[TCP Scan]${NC} Scan des ports courants..."
            for port in 21 22 23 25 53 80 110 135 139 143 443 445 993 995 1433 3306 3389 5432 8080; do
                echo -n "Port $port: "
                if nc -z -w 1 $TARGET $port 2>/dev/null; then
                    echo -e "${GREEN}OUVERT${NC}"
                else
                    echo -e "${RED}FERMÉ${NC}"
                fi
            done
            ;;
        4)
            echo -e "\n${YELLOW}[HTTP Requests]${NC} Envoi de 20 requêtes HTTP..."
            for i in $(seq 1 20); do
                status=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 2 http://$TARGET 2>/dev/null)
                echo "Requête $i: HTTP $status"
                sleep 0.2
            done
            echo -e "${GREEN}Terminé.${NC}"
            ;;
        5)
            echo -e "\n${YELLOW}[DNS Queries]${NC} Résolutions DNS via $TARGET..."
            domains=("google.com" "microsoft.com" "github.com" "amazon.com" "facebook.com")
            for domain in "${domains[@]}"; do
                echo -n "Résolution de $domain: "
                if result=$(nslookup $domain $TARGET 2>/dev/null | grep -A1 "Name:" | tail -1); then
                    echo -e "${GREEN}OK${NC} - $result"
                else
                    echo -e "${RED}ÉCHEC${NC}"
                fi
            done
            ;;
        6)
            echo -e "\n${YELLOW}[Telnet Test]${NC} Connexion au port 23..."
            nc -v -w 5 $TARGET 23
            ;;
        7)
            echo -e "\n${YELLOW}[SSH Test]${NC} Connexion au port 22..."
            nc -v -w 5 $TARGET 22
            ;;
        8)
            echo -e "\n${YELLOW}[SMB Test]${NC} Connexion au port 445..."
            nc -v -w 5 $TARGET 445
            ;;
        9)
            read -p "Entrez le numéro de port: " custom_port
            read -p "Protocole (tcp/udp): " proto
            echo -e "\n${YELLOW}[Custom Test]${NC} Port $custom_port/$proto..."
            if [ "$proto" = "udp" ]; then
                nc -v -u -w 5 $TARGET $custom_port
            else
                nc -v -w 5 $TARGET $custom_port
            fi
            ;;
        0)
            echo -e "${GREEN}Au revoir!${NC}"
            exit 0
            ;;
        *)
            echo -e "${RED}Choix invalide.${NC}"
            ;;
    esac
    
    echo ""
    read -p "Appuyez sur Entrée pour continuer..."
done
```

### 5.5 Script : Audit complet avec rapport HTML

```bash
#!/bin/bash
# Fichier: audit_securite.sh
# Description: Audit de sécurité complet avec rapport HTML
# Usage: ./audit_securite.sh [IP_CIBLE]

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# IP cible
if [ -z "$1" ]; then
    TARGET=$(grep nameserver /etc/resolv.conf | awk '{print $2}')
else
    TARGET=$1
fi

REPORT_FILE="audit_$(date +%Y%m%d_%H%M%S).html"
TIMESTAMP=$(date "+%Y-%m-%d %H:%M:%S")

# Variables pour le résumé
OPEN_PORTS=()
CLOSED_PORTS=()
PING_STATUS="Unknown"
RECOMMENDATIONS=()

echo -e "${CYAN}==========================================${NC}"
echo -e "${CYAN}     Audit de sécurité en cours...${NC}"
echo -e "${CYAN}==========================================${NC}"
echo -e "Cible: $TARGET"
echo -e "Rapport: $REPORT_FILE"
echo ""

# Fonction pour écrire dans le rapport
write_html() {
    echo "$1" >> $REPORT_FILE
}

# En-tête HTML
cat > $REPORT_FILE << 'HEADER'
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport d'Audit de Sécurité</title>
    <style>
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            margin: 40px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
        }
        h2 {
            color: #34495e;
            margin-top: 30px;
            border-left: 4px solid #3498db;
            padding-left: 10px;
        }
        .info {
            background: #ecf0f1;
            padding: 15px;
            border-radius: 5px;
            margin: 15px 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }
        th, td {
            border: 1px solid #bdc3c7;
            padding: 12px;
            text-align: left;
        }
        th {
            background-color: #3498db;
            color: white;
        }
        tr:nth-child(even) {
            background-color: #f9f9f9;
        }
        .open {
            color: #27ae60;
            font-weight: bold;
        }
        .closed {
            color: #e74c3c;
            font-weight: bold;
        }
        .warning {
            color: #f39c12;
            font-weight: bold;
        }
        .recommendation {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 10px 15px;
            margin: 10px 0;
        }
        .critical {
            background: #f8d7da;
            border-left: 4px solid #dc3545;
            padding: 10px 15px;
            margin: 10px 0;
        }
        .success {
            background: #d4edda;
            border-left: 4px solid #28a745;
            padding: 10px 15px;
            margin: 10px 0;
        }
        .summary-box {
            display: inline-block;
            padding: 20px;
            margin: 10px;
            border-radius: 5px;
            text-align: center;
            min-width: 150px;
        }
        .summary-open {
            background: #d4edda;
            border: 2px solid #28a745;
        }
        .summary-closed {
            background: #f8d7da;
            border: 2px solid #dc3545;
        }
    </style>
</head>
<body>
<div class="container">
HEADER

write_html "<h1>🔒 Rapport d'Audit de Sécurité</h1>"
write_html "<div class='info'>"
write_html "<strong>Cible:</strong> $TARGET<br>"
write_html "<strong>Date:</strong> $TIMESTAMP<br>"
write_html "<strong>Auditeur:</strong> Script automatisé (WSL)"
write_html "</div>"

# ============================================
# SECTION 1: TEST ICMP
# ============================================
echo -e "${YELLOW}[1/5]${NC} Test ICMP..."

write_html "<h2>1. Test ICMP (Ping)</h2>"
write_html "<table><tr><th>Test</th><th>Résultat</th></tr>"

if ping -c 3 -W 2 $TARGET &>/dev/null; then
    PING_STATUS="Autorisé"
    write_html "<tr><td>Echo Request (Type 8)</td><td class='open'>✓ Autorisé</td></tr>"
    RECOMMENDATIONS+=("ICMP est autorisé. Considérez le bloquer sur les réseaux publics.")
else
    PING_STATUS="Bloqué"
    write_html "<tr><td>Echo Request (Type 8)</td><td class='closed'>✗ Bloqué</td></tr>"
fi

write_html "</table>"

# ============================================
# SECTION 2: SCAN DES PORTS
# ============================================
echo -e "${YELLOW}[2/5]${NC} Scan des ports..."

write_html "<h2>2. Scan des Ports TCP</h2>"
write_html "<table><tr><th>Port</th><th>Service</th><th>État</th><th>Risque</th></tr>"

declare -A PORT_INFO=(
    [21]="FTP|Moyen - Protocole non chiffré"
    [22]="SSH|Faible si bien configuré"
    [23]="Telnet|CRITIQUE - Non chiffré"
    [25]="SMTP|Moyen - Spam potentiel"
    [53]="DNS|Faible"
    [80]="HTTP|Moyen - Non chiffré"
    [135]="RPC|Élevé - Cible fréquente"
    [139]="NetBIOS|Élevé - Attaques SMB"
    [443]="HTTPS|Faible"
    [445]="SMB|CRITIQUE - Ransomware"
    [1433]="MSSQL|Élevé si exposé"
    [3306]="MySQL|Élevé si exposé"
    [3389]="RDP|Élevé - Cible fréquente"
    [5985]="WinRM-HTTP|Moyen"
    [5986]="WinRM-HTTPS|Faible"
    [8080]="HTTP-Alt|Moyen"
)

for port in 21 22 23 25 53 80 135 139 443 445 1433 3306 3389 5985 5986 8080; do
    IFS='|' read -r service risk <<< "${PORT_INFO[$port]}"
    
    if nc -z -w 2 $TARGET $port 2>/dev/null; then
        OPEN_PORTS+=($port)
        write_html "<tr><td>$port</td><td>$service</td><td class='open'>OUVERT</td><td>$risk</td></tr>"
        
        # Recommandations spécifiques
        case $port in
            23) RECOMMENDATIONS+=("PORT 23 (Telnet) OUVERT - CRITIQUE! Désactivez Telnet immédiatement.");;
            445) RECOMMENDATIONS+=("PORT 445 (SMB) OUVERT - Vérifiez que SMBv1 est désactivé.");;
            3389) RECOMMENDATIONS+=("PORT 3389 (RDP) OUVERT - Activez NLA et utilisez un VPN.");;
            135) RECOMMENDATIONS+=("PORT 135 (RPC) OUVERT - Limitez l'accès au réseau local uniquement.");;
        esac
    else
        CLOSED_PORTS+=($port)
        write_html "<tr><td>$port</td><td>$service</td><td class='closed'>FERMÉ</td><td>-</td></tr>"
    fi
done

write_html "</table>"

# ============================================
# SECTION 3: SERVICES DÉTECTÉS
# ============================================
echo -e "${YELLOW}[3/5]${NC} Analyse des services..."

write_html "<h2>3. Détails des Services Ouverts</h2>"

for port in "${OPEN_PORTS[@]}"; do
    write_html "<h3>Port $port</h3>"
    
    case $port in
        80|8080)
            write_html "<pre>"
            curl -sI --connect-timeout 3 http://$TARGET:$port 2>/dev/null | head -10 >> $REPORT_FILE
            write_html "</pre>"
            ;;
        443)
            write_html "<pre>"
            curl -sI -k --connect-timeout 3 https://$TARGET 2>/dev/null | head -10 >> $REPORT_FILE
            write_html "</pre>"
            ;;
        22)
            write_html "<pre>"
            echo "Bannière SSH:" >> $REPORT_FILE
            timeout 3 nc $TARGET 22 2>/dev/null | head -1 >> $REPORT_FILE
            write_html "</pre>"
            ;;
        *)
            write_html "<p>Service détecté sur le port $port</p>"
            ;;
    esac
done

# ============================================
# SECTION 4: ÉTAT DU PARE-FEU
# ============================================
echo -e "${YELLOW}[4/5]${NC} Récupération de l'état du pare-feu..."

write_html "<h2>4. État du Pare-feu Windows</h2>"
write_html "<pre>"

powershell.exe -Command "
    Get-NetFirewallProfile | ForEach-Object {
        Write-Output \"Profil: \$(\$_.Name)\"
        Write-Output \"  État: \$(if (\$_.Enabled) { 'ACTIF' } else { 'DÉSACTIVÉ' })\"
        Write-Output \"  Action entrante par défaut: \$(\$_.DefaultInboundAction)\"
        Write-Output \"  Action sortante par défaut: \$(\$_.DefaultOutboundAction)\"
        Write-Output ''
    }
" 2>/dev/null | tr -d '\r' >> $REPORT_FILE

write_html "</pre>"

# ============================================
# SECTION 5: RECOMMANDATIONS
# ============================================
echo -e "${YELLOW}[5/5]${NC} Génération des recommandations..."

write_html "<h2>5. Recommandations de Sécurité</h2>"

# Recommandations générales
if [ ${#OPEN_PORTS[@]} -gt 5 ]; then
    RECOMMENDATIONS+=("Trop de ports ouverts (${#OPEN_PORTS[@]}). Fermez les ports non essentiels.")
fi

if [ ${#OPEN_PORTS[@]} -eq 0 ]; then
    write_html "<div class='success'>"
    write_html "<strong>✓ Excellent!</strong> Aucun port ouvert détecté depuis l'extérieur."
    write_html "</div>"
fi

for rec in "${RECOMMENDATIONS[@]}"; do
    if [[ "$rec" == *"CRITIQUE"* ]]; then
        write_html "<div class='critical'>⚠️ $rec</div>"
    else
        write_html "<div class='recommendation'>💡 $rec</div>"
    fi
done

# Recommandations standards
write_html "<h3>Bonnes pratiques générales</h3>"
write_html "<ul>"
write_html "<li>Activez la journalisation du pare-feu</li>"
write_html "<li>Utilisez le profil 'Public' sur les réseaux non fiables</li>"
write_html "<li>Mettez à jour Windows régulièrement</li>"
write_html "<li>Désactivez SMBv1 si ce n'est pas déjà fait</li>"
write_html "<li>Utilisez des mots de passe forts pour RDP et SMB</li>"
write_html "</ul>"

# ============================================
# RÉSUMÉ
# ============================================
write_html "<h2>6. Résumé</h2>"
write_html "<div style='text-align: center;'>"
write_html "<div class='summary-box summary-open'>"
write_html "<h3>${#OPEN_PORTS[@]}</h3>"
write_html "<p>Ports ouverts</p>"
write_html "</div>"
write_html "<div class='summary-box summary-closed'>"
write_html "<h3>${#CLOSED_PORTS[@]}</h3>"
write_html "<p>Ports fermés</p>"
write_html "</div>"
write_html "</div>"

write_html "<p><strong>Ping ICMP:</strong> $PING_STATUS</p>"
write_html "<p><strong>Ports ouverts:</strong> ${OPEN_PORTS[*]:-Aucun}</p>"

# Pied de page
write_html "<hr>"
write_html "<p style='text-align: center; color: #7f8c8d;'>"
write_html "Rapport généré automatiquement - Cours Systèmes d'exploitation"
write_html "</p>"
write_html "</div></body></html>"

echo ""
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}     Audit terminé!${NC}"
echo -e "${GREEN}==========================================${NC}"
echo -e "Rapport généré: ${CYAN}$REPORT_FILE${NC}"
echo ""
echo -e "Pour ouvrir le rapport:"
echo -e "  ${YELLOW}explorer.exe $REPORT_FILE${NC}"
echo -e "  ou"
echo -e "  ${YELLOW}wslview $REPORT_FILE${NC}"
```

### 5.6 Script : Surveillance en temps réel

```bash
#!/bin/bash
# Fichier: surveillance_reseau.sh
# Description: Surveillance réseau en temps réel avec journalisation
# Usage: ./surveillance_reseau.sh [IP_CIBLE]

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# IP cible
if [ -z "$1" ]; then
    TARGET=$(grep nameserver /etc/resolv.conf | awk '{print $2}')
else
    TARGET=$1
fi

LOGFILE="surveillance_$(date +%Y%m%d_%H%M%S).log"
INTERVAL=5  # Intervalle en secondes

# Ports à surveiller
WATCH_PORTS=(22 80 443 445 3389)

log() {
    local msg="[$(date '+%H:%M:%S')] $1"
    echo -e "$msg" | tee -a $LOGFILE
}

clear
echo -e "${CYAN}==========================================${NC}"
echo -e "${CYAN}    Surveillance Réseau en Temps Réel${NC}"
echo -e "${CYAN}==========================================${NC}"
echo -e "Cible: $TARGET"
echo -e "Intervalle: ${INTERVAL}s"
echo -e "Log: $LOGFILE"
echo -e "Ports surveillés: ${WATCH_PORTS[*]}"
echo -e "${CYAN}==========================================${NC}"
echo -e "${YELLOW}Appuyez sur Ctrl+C pour arrêter${NC}"
echo ""

log "Démarrage de la surveillance de $TARGET"

# Fonction de nettoyage
cleanup() {
    echo ""
    log "Arrêt de la surveillance"
    echo -e "${GREEN}Surveillance terminée. Log: $LOGFILE${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# État précédent
declare -A PREV_STATE

# Boucle de surveillance
while true; do
    echo -e "\n${CYAN}--- $(date '+%Y-%m-%d %H:%M:%S') ---${NC}"
    
    # Test ICMP
    if ping -c 1 -W 1 $TARGET &>/dev/null; then
        echo -e "ICMP: ${GREEN}OK${NC}"
        
        if [ "${PREV_STATE[icmp]}" = "down" ]; then
            log "ALERT: ICMP rétabli"
        fi
        PREV_STATE[icmp]="up"
    else
        echo -e "ICMP: ${RED}DOWN${NC}"
        
        if [ "${PREV_STATE[icmp]}" = "up" ]; then
            log "ALERT: ICMP perdu!"
        fi
        PREV_STATE[icmp]="down"
    fi
    
    # Test des ports
    for port in "${WATCH_PORTS[@]}"; do
        if nc -z -w 1 $TARGET $port 2>/dev/null; then
            echo -e "Port $port: ${GREEN}OUVERT${NC}"
            
            if [ "${PREV_STATE[$port]}" = "closed" ]; then
                log "ALERT: Port $port maintenant OUVERT!"
            fi
            PREV_STATE[$port]="open"
        else
            echo -e "Port $port: ${RED}FERMÉ${NC}"
            
            if [ "${PREV_STATE[$port]}" = "open" ]; then
                log "ALERT: Port $port maintenant FERMÉ!"
            fi
            PREV_STATE[$port]="closed"
        fi
    done
    
    # Statistiques réseau (si disponible)
    if command -v ss &>/dev/null; then
        CONN_COUNT=$(ss -tn state established 2>/dev/null | wc -l)
        echo -e "Connexions établies: ${YELLOW}$CONN_COUNT${NC}"
    fi
    
    sleep $INTERVAL
done
```

---

## 6. Analyse avec Wireshark

### 6.1 Filtres Wireshark pour le pare-feu

```
# Trafic vers/depuis l'hôte Windows
ip.addr == 172.x.x.x

# Tout le trafic TCP
tcp

# Tout le trafic ICMP
icmp

# Tentatives de connexion refusées (TCP RST)
tcp.flags.reset == 1

# Paquets ICMP "Destination Unreachable"
icmp.type == 3

# Demandes de connexion TCP (SYN)
tcp.flags.syn == 1 && tcp.flags.ack == 0

# Port spécifique
tcp.port == 445

# Filtres combinés
ip.addr == 172.x.x.x && tcp.port == 3389
```

### 6.2 Capture depuis WSL avec tcpdump

```bash
#!/bin/bash
# Fichier: capture_trafic.sh
# Description: Capture le trafic réseau pour analyse

# Vérifier les droits root
if [ "$EUID" -ne 0 ]; then
    echo "Ce script nécessite les droits root"
    echo "Exécutez: sudo $0"
    exit 1
fi

# Paramètres
INTERFACE=${1:-eth0}
DURATION=${2:-60}
OUTPUT="capture_$(date +%Y%m%d_%H%M%S).pcap"

echo "==========================================="
echo "     Capture de trafic réseau"
echo "==========================================="
echo "Interface: $INTERFACE"
echo "Durée: ${DURATION}s"
echo "Fichier: $OUTPUT"
echo "==========================================="

# Lister les interfaces disponibles
echo ""
echo "Interfaces disponibles:"
ip link show | grep -E "^[0-9]+" | awk -F: '{print "  " $2}'
echo ""

# Démarrer la capture
echo "Capture en cours... (Ctrl+C pour arrêter)"
timeout $DURATION tcpdump -i $INTERFACE -w $OUTPUT 2>/dev/null

echo ""
echo "Capture terminée: $OUTPUT"
echo ""
echo "Pour analyser avec Wireshark:"
echo "  wireshark.exe \$(wslpath -w $OUTPUT)"
echo ""
echo "Statistiques rapides:"
tcpdump -r $OUTPUT -q 2>/dev/null | head -20
```

### 6.3 Scénarios d'analyse

```
Port OUVERT (service actif, pare-feu autorise):
─────────────────────────────────────────────
Client → Serveur: SYN
Serveur → Client: SYN-ACK
Client → Serveur: ACK
(Connexion établie - Three-way handshake complet)

Port FERMÉ (pas de service, pare-feu autorise):
─────────────────────────────────────────────
Client → Serveur: SYN
Serveur → Client: RST-ACK
(Connexion refusée par le système)

Port FILTRÉ (pare-feu bloque):
─────────────────────────────────────────────
Client → Serveur: SYN
(Pas de réponse - timeout)
ou
Serveur → Client: ICMP Destination Unreachable
```

---

## 7. Sécurité des données

### 7.1 Commandes depuis WSL pour la sécurité Windows

```bash
#!/bin/bash
# Fichier: securite_utils.sh
# Fonctions de sécurité Windows depuis WSL

# Vérifier l'état de BitLocker
bitlocker_status() {
    echo "=== État BitLocker ==="
    powershell.exe -Command "Get-BitLockerVolume | Format-Table MountPoint, VolumeStatus, EncryptionPercentage"
}

# Voir les permissions d'un dossier
get_permissions() {
    local path=$1
    if [ -z "$path" ]; then
        echo "Usage: get_permissions <chemin_windows>"
        echo "Exemple: get_permissions 'C:\\Users\\Public'"
        return 1
    fi
    
    powershell.exe -Command "(Get-Acl '$path').Access | Format-Table IdentityReference, FileSystemRights, AccessControlType"
}

# Vérifier les partages réseau
list_shares() {
    echo "=== Partages réseau ==="
    powershell.exe -Command "Get-SmbShare | Format-Table Name, Path, Description"
}

# Voir les utilisateurs locaux
list_users() {
    echo "=== Utilisateurs locaux ==="
    powershell.exe -Command "Get-LocalUser | Format-Table Name, Enabled, LastLogon"
}

# Voir les groupes locaux
list_groups() {
    echo "=== Groupes locaux ==="
    powershell.exe -Command "Get-LocalGroup | Format-Table Name, Description"
}

# Vérifier les services en cours
list_services() {
    echo "=== Services en cours ==="
    powershell.exe -Command "Get-Service | Where-Object {\$_.Status -eq 'Running'} | Format-Table Name, DisplayName"
}

# Vérifier Windows Defender
defender_status() {
    echo "=== État Windows Defender ==="
    powershell.exe -Command "Get-MpComputerStatus | Select-Object AntivirusEnabled, RealTimeProtectionEnabled, IoavProtectionEnabled | Format-List"
}

# Voir les mises à jour installées récemment
recent_updates() {
    echo "=== Mises à jour récentes ==="
    powershell.exe -Command "Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 | Format-Table HotFixID, Description, InstalledOn"
}

# Aide
securite_help() {
    echo "=== Fonctions de sécurité ==="
    echo "bitlocker_status     - État du chiffrement BitLocker"
    echo "get_permissions      - Permissions d'un dossier"
    echo "list_shares          - Partages réseau"
    echo "list_users           - Utilisateurs locaux"
    echo "list_groups          - Groupes locaux"
    echo "list_services        - Services en cours"
    echo "defender_status      - État Windows Defender"
    echo "recent_updates       - Mises à jour récentes"
}
```

### 7.2 Vérification des permissions via script

```bash
#!/bin/bash
# Fichier: audit_permissions.sh
# Audit des permissions sur les dossiers sensibles

echo "==========================================="
echo "     Audit des permissions Windows"
echo "==========================================="

# Dossiers à vérifier
FOLDERS=(
    "C:\\Users\\Public"
    "C:\\Windows\\System32"
    "C:\\Program Files"
)

for folder in "${FOLDERS[@]}"; do
    echo ""
    echo "=== $folder ==="
    powershell.exe -Command "
        try {
            \$acl = Get-Acl '$folder'
            Write-Output 'Propriétaire: ' + \$acl.Owner
            Write-Output ''
            \$acl.Access | Format-Table IdentityReference, FileSystemRights, AccessControlType -AutoSize
        } catch {
            Write-Output 'Erreur: Accès refusé ou dossier inexistant'
        }
    "
done
```

---

## 8. Travaux pratiques

### TP 1 : Configuration du pare-feu depuis WSL (30 min)

**Objectif** : Configurer le pare-feu Windows en utilisant les scripts Bash.

**Partie A : Préparation**

```bash
# 1. Télécharger et charger les utilitaires
source firewall_utils.sh

# 2. Vérifier l'état actuel
fw_status

# 3. Lister les règles existantes
fw_list_inbound | head -30
```

**Partie B : Création de règles**

```bash
# 1. Bloquer le port Telnet (23)
fw_block_port 23 TCP "TP1_Bloquer_Telnet"

# 2. Bloquer le ping depuis l'extérieur
fw_block_ping

# 3. Autoriser le port 8080 pour un serveur de test
fw_allow_port 8080 TCP "TP1_Autoriser_8080"

# 4. Vérifier les règles créées
fw_search "TP1"
```

**Partie C : Test des règles**

```bash
# Obtenir l'IP Windows
WINDOWS_IP=$(grep nameserver /etc/resolv.conf | awk '{print $2}')

# Tester le ping (devrait échouer)
ping -c 3 $WINDOWS_IP

# Tester le port 23 (devrait échouer)
nc -v -w 3 $WINDOWS_IP 23

# Tester le port 8080 (devrait réussir si un service écoute)
nc -v -w 3 $WINDOWS_IP 8080
```

**Partie D : Nettoyage**

```bash
# Supprimer les règles de test
fw_delete_rule "TP1_Bloquer_Telnet"
fw_delete_rule "TP1_Autoriser_8080"
fw_delete_rule "WSL_Block_Ping"

# Vérifier
fw_search "TP1"
```

**Questions** :
1. Quelle est la différence entre un port filtré et un port fermé ?
2. Pourquoi est-il important de bloquer le port 23 (Telnet) ?

---

### TP 2 : Analyse du trafic avec Wireshark (45 min)

**Objectif** : Observer le comportement du pare-feu avec Wireshark.

**Partie A : Préparation**

```bash
# 1. Créer une règle de blocage pour le test
source firewall_utils.sh
fw_block_port 9999 TCP "TP2_Test_Block"

# 2. Démarrer un serveur sur le port 8888 (autorisé)
# Dans un terminal Windows PowerShell:
# python -m http.server 8888
```

**Partie B : Capture**

1. Lancez Wireshark sur Windows
2. Sélectionnez l'interface réseau appropriée
3. Appliquez le filtre: `ip.addr == <IP_WSL>`

**Partie C : Génération de trafic**

```bash
WINDOWS_IP=$(grep nameserver /etc/resolv.conf | awk '{print $2}')

# Test 1: Port ouvert (8888)
echo "Test port 8888 (ouvert)..."
nc -v -w 3 $WINDOWS_IP 8888

# Test 2: Port bloqué (9999)
echo "Test port 9999 (bloqué)..."
nc -v -w 3 $WINDOWS_IP 9999

# Test 3: Port fermé (7777)
echo "Test port 7777 (fermé)..."
nc -v -w 3 $WINDOWS_IP 7777
```

**Partie D : Analyse dans Wireshark**

Complétez le tableau :

| Port | Paquets observés | Réponse | Conclusion |
|------|-----------------|---------|------------|
| 8888 | SYN → SYN-ACK → ACK | | |
| 9999 | SYN → ? | | |
| 7777 | SYN → ? | | |

**Partie E : Nettoyage**

```bash
fw_delete_rule "TP2_Test_Block"
```

---

### TP 3 : Script d'audit complet (60 min)

**Objectif** : Créer un script d'audit personnalisé.

**Exercice** : Complétez le script suivant

```bash
#!/bin/bash
# Fichier: tp3_mon_audit.sh
# Votre script d'audit personnalisé

# TODO 1: Définir les couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

# TODO 2: Obtenir l'IP Windows automatiquement
WINDOWS_IP="???"

# TODO 3: Créer une fonction qui teste si un port est ouvert
test_port() {
    local port=$1
    # Complétez cette fonction
    # Elle doit retourner 0 si le port est ouvert, 1 sinon
}

# TODO 4: Créer une fonction qui génère un rapport simple
generate_report() {
    echo "=== Rapport d'audit ==="
    echo "Date: $(date)"
    echo "Cible: $WINDOWS_IP"
    echo ""
    
    # Testez les ports suivants: 22, 80, 443, 445, 3389
    # Affichez le résultat pour chaque port
    
    # Complétez...
}

# TODO 5: Appeler la fonction
generate_report
```

**Critères d'évaluation** :
- Le script s'exécute sans erreur
- L'IP Windows est détectée automatiquement
- Les ports sont testés correctement
- Le rapport est lisible et informatif

---

### TP 4 : Projet - Surveillance automatisée (Devoir maison)

**Objectif** : Créer un système de surveillance réseau complet.

**Consignes** :

1. Créez un script `surveillance.sh` qui :
   - Surveille les ports 22, 80, 443, 445, 3389 toutes les 30 secondes
   - Enregistre les changements d'état dans un fichier log
   - Envoie une alerte (affichage + son) quand un port change d'état
   - Génère un rapport HTML à la fin

2. Le script doit utiliser les fonctions de `firewall_utils.sh`

3. Bonus : Ajoutez un mode "daemon" qui s'exécute en arrière-plan

**Livrable** : Le script + un rapport d'exécution de 10 minutes

---

## Annexes

### A. Aide-mémoire des commandes

```
┌─────────────────────────────────────────────────────────────────┐
│           AIDE-MÉMOIRE - PARE-FEU DEPUIS WSL                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FONCTIONS BASH (après source firewall_utils.sh):              │
│  fw_status              # État des profils                     │
│  fw_list_inbound        # Règles entrantes                     │
│  fw_block_port <port>   # Bloquer un port                      │
│  fw_allow_port <port>   # Autoriser un port                    │
│  fw_block_ping          # Bloquer ICMP                         │
│  fw_delete_rule <nom>   # Supprimer une règle                  │
│  fw_cleanup             # Supprimer règles WSL_*               │
│                                                                 │
│  TESTS RÉSEAU:                                                  │
│  ping <ip>              # Test ICMP                            │
│  nc -zv <ip> <port>     # Test port TCP                        │
│  nc -zuv <ip> <port>    # Test port UDP                        │
│  nslookup <dom> <ip>    # Test DNS                             │
│                                                                 │
│  APPEL WINDOWS DEPUIS WSL:                                      │
│  powershell.exe -Command "..."                                 │
│  cmd.exe /c "..."                                              │
│  netsh.exe advfirewall ...                                     │
│                                                                 │
│  IP WINDOWS:                                                    │
│  grep nameserver /etc/resolv.conf | awk '{print $2}'           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### B. Ressources

- Documentation Microsoft Firewall: https://docs.microsoft.com/en-us/windows/security/
- WSL Documentation: https://docs.microsoft.com/en-us/windows/wsl/
- Wireshark: https://www.wireshark.org/docs/

### C. Glossaire

| Terme | Définition |
|-------|------------|
| **WSL** | Windows Subsystem for Linux |
| **ACL** | Access Control List |
| **ICMP** | Internet Control Message Protocol |
| **RST** | Reset (flag TCP) |
| **SYN** | Synchronize (flag TCP) |
| **WFP** | Windows Filtering Platform |

---

*Document créé pour le cours de Systèmes d'exploitation*
*Collège de Maisonneuve - Environnement WSL*
