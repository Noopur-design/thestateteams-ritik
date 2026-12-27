#!/usr/bin/env bash
# Puts the website on a new server with Ubuntu, e.g. a VPS of Hostinger. Run it as root in the terminal of the server:
#
#   bash <(curl -fsSL https://raw.githubusercontent.com/Noopur-design/thestateteams-ritik/main/deploy/install.sh)
#
# It installs Docker, gets this repository and starts `clipbomber setup`, which does the rest. Running it again does no harm.
set -Eeuo pipefail

REPOSITORY=${CLIPBOMBER_REPOSITORY:-https://github.com/Noopur-design/thestateteams-ritik.git}
ROOT=/opt/clipbomber

step() { printf '\n→ %s\n' "$*"; }
die() {
  printf '\n✗ %s\n' "$1" >&2
  shift
  if (($#)); then printf '  %s\n' "$@" >&2; fi
  exit 1
}

trap 'die "This step did not work. What went wrong is written above." "Run the same command again. If it stops at the same place, send these lines to your developer."' ERR

check_server() {
  ((EUID == 0)) || die "Only the administrator can do this. Log in as root, or type \"sudo -i\" first."
  # shellcheck source=/dev/null
  . /etc/os-release
  [[ $ID == ubuntu || $ID == debian ]] || die "This needs Ubuntu 24.04, and here is ${PRETTY_NAME:-something else}." \
    "At Hostinger: VPS, Manage, OS & Panel, Operating System, Plain OS, Ubuntu 24.04. That deletes everything on this server."
  [[ -d /run/systemd/system ]] || die "This is not a whole server but a container, so nothing can run here at night."
  local memory disk user
  memory=$(awk '/^MemTotal/ { print int($2 / 1024) }' /proc/meminfo)
  ((memory > 1700)) || die "This server has $memory MB of memory. The website needs at least 2 GB."
  disk=$(df --output=avail -m / | tail -n 1)
  ((disk > 12000)) || die "Only $((disk / 1024)) GB of the disk are free. The website needs at least 12 GB."
  # The website needs both doors for itself
  if [[ ! -d $ROOT/app/.git ]] && command -v ss >/dev/null; then
    user=$(ss -Htlnp '( sport = :80 or sport = :443 )' | grep -o '(("[^"]*"' | tr -d '("' | sort -u | paste -sd' ' || true)
    [[ -z $user ]] || die "Another program on this server is a web server already: $user." \
      "Use a server with nothing but Ubuntu 24.04 on it. At Hostinger: VPS, Manage, OS & Panel, Operating System, Plain OS. That deletes everything on this server."
  fi
}

install_packages() {
  export DEBIAN_FRONTEND=noninteractive
  # A new server is often busy with its own updates in the first minutes
  local apt=(apt-get -q -o DPkg::Lock::Timeout=600)
  # If the server went off in the middle of an installation. Otherwise it has nothing to do.
  dpkg --configure -a >/dev/null 2>&1 || true
  "${apt[@]}" update >/dev/null
  "${apt[@]}" install -y --no-install-recommends ca-certificates curl git openssl openssh-client iproute2 bind9-dnsutils ufw fail2ban python3-systemd \
    unattended-upgrades >/dev/null
  if ! docker compose version >/dev/null 2>&1; then
    # shellcheck source=/dev/null
    . /etc/os-release
    install -d -m 755 /etc/apt/keyrings
    curl -fsSL "https://download.docker.com/linux/$ID/gpg" -o /etc/apt/keyrings/docker.asc
    chmod 644 /etc/apt/keyrings/docker.asc
    printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/%s %s stable\n' \
      "$(dpkg --print-architecture)" "$ID" "$VERSION_CODENAME" >/etc/apt/sources.list.d/docker.list
    "${apt[@]}" update >/dev/null
    "${apt[@]}" install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin >/dev/null
  fi
  systemctl enable -q --now docker fail2ban
}

# Building a new version needs about 1.5 GB on top for a minute. On a small server, a file on the disk helps out.
add_swap() {
  local memory
  memory=$(awk '/^(MemTotal|SwapTotal)/ { sum += $2 } END { print int(sum / 1024) }' /proc/meminfo)
  if ((memory > 4500)) || [[ -e /swapfile ]]; then return; fi
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap -q /swapfile
  swapon /swapfile
  printf '/swapfile none swap sw 0 0\n' >>/etc/fstab
}

main() {
  step "Looking at the server"
  check_server
  step "Installing what the website needs. This takes a few minutes"
  install_packages
  add_swap
  step "Getting the website from GitHub"
  mkdir -p "$ROOT"
  chmod 700 "$ROOT"
  if [[ ! -d $ROOT/app/.git ]]; then
    git clone -q --branch main "$REPOSITORY" "$ROOT/app"
  elif [[ ! -e $ROOT/state/current ]]; then
    # The first try did not get to its end. Take what is newest now.
    git -C "$ROOT/app" fetch -q origin main
    rm -f "$ROOT/app/.git/index.lock"
    git -C "$ROOT/app" checkout -q --force --detach origin/main
  fi
  ln -sfn "$ROOT/app/deploy/clipbomber" /usr/local/bin/clipbomber
  clipbomber setup
}
main
