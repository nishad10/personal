/**
 * Homelab page content. This page is public, so keep it at "blog post" level:
 * no addresses, hostnames, account names, ports or anything else that helps
 * someone find or get into the machine.
 */
export const homelabIntro = [
  "One small server at home runs the things I would otherwise rent from someone else: my media library, my photos, my paperwork, my smart home and a language model that never leaves the house.",
  "It is a single machine on purpose. Everything is a container or a virtual machine on Proxmox, so each service is boxed off from the others and can be backed up, moved or rebuilt on its own.",
];

export const hardware = [
  { label: "Hypervisor", value: "Proxmox VE", note: "Single node" },
  { label: "CPU", value: "Intel Core i3-8100", note: "4 cores" },
  { label: "Memory", value: "32 GB", note: "DDR4" },
  { label: "Fast storage", value: "NVMe SSD", note: "System and guest disks" },
  { label: "Bulk storage", value: "3 × 3 TB", note: "ZFS raidz1, about 6 TB usable" },
  { label: "GPU", value: "RTX 5060 Ti", note: "16 GB, for local AI" },
];

export type Service = {
  name: string;
  group: string;
  what: string;
  use: string;
  status?: string;
};

export const services: Service[] = [
  {
    name: "Plex",
    group: "Media",
    what: "Media server",
    use: "Movies, shows and music on every screen in the house, streamed from the ZFS pool.",
  },
  {
    name: "Immich",
    group: "Photos",
    what: "Photo and video library",
    use: "Phone photos and videos back up here instead of a cloud album.",
  },
  {
    name: "Paperless-ngx",
    group: "Documents",
    what: "Document archive",
    use: "Scans and PDFs get read, tagged and made searchable, so paperwork is one search away.",
  },
  {
    name: "Home Assistant",
    group: "Smart home",
    what: "Home automation",
    use: "Lighting schedules, room sensors, a wall dashboard, and an assistant backed by the local model.",
  },
  {
    name: "Pi-hole",
    group: "Network",
    what: "DNS filtering, on a Raspberry Pi",
    use: "Blocks ads and trackers for devices on the home network before they load.",
  },
  {
    name: "Tailscale",
    group: "Network",
    what: "Private remote access",
    use: "My own devices reach the lab over a private network when I am away from home.",
  },
  {
    name: "Grafana, InfluxDB and Loki",
    group: "Monitoring",
    what: "Metrics, logs and dashboards",
    use: "One place to chart how the lab is doing over time, so trends show up before they become problems.",
  },
  {
    name: "llama.cpp",
    group: "Local AI",
    what: "Language model server",
    use: "Runs an open-weight model on the GPU and serves it to the rest of the lab through an OpenAI-style API.",
  },
  {
    name: "Hermes",
    group: "Local AI",
    what: "Personal AI assistant",
    use: "My own assistant, running on the local model with tools for chat and everyday tasks. I talk to it from my phone, and prompts and answers never leave the house.",
  },
  {
    name: "Survival Agent Lab",
    group: "Local AI",
    what: "Reinforcement-learning training ground",
    use: "A small 2D survival world where tiny RL models learn to gather, build and stay alive, and language-model agents play the same world through text. It has its own container and the graphics card while it runs.",
    status: "In progress",
  },
  {
    name: "File share",
    group: "Storage",
    what: "Network file server",
    use: "Shared folders on the ZFS pool for the computers at home.",
  },
];

export const raidIntro = [
  "The bulk storage is three ordinary 3 TB hard drives that ZFS runs as one pool, in a layout called raidz1. Together they behave like a single drive of about 6 TB — with one trick that matters: any one of the three drives can die, completely, and nothing is lost.",
  "Here is how that works, without the jargon.",
];

export const raidPoints = [
  {
    title: "Data is spread across all three",
    text: "Nothing lives on just one drive. Every file is cut into blocks, and the blocks are striped across all three drives, so each drive holds pieces of everything rather than whole files.",
  },
  {
    title: "Every stripe carries a spare piece",
    text: "For each set of blocks, ZFS also writes one extra block called parity — the result of a simple calculation over the others. If any block in the set goes missing, the same calculation run backwards recreates it. The parity blocks rotate across the drives, so no single drive is the special one.",
  },
  {
    title: "The cost is one drive of space",
    text: "Parity takes room: three 3 TB drives hold 9 TB raw, and roughly one drive's worth is spent on parity, leaving about 6 TB usable. That space is the insurance premium, paid once, up front.",
  },
  {
    title: "When a drive dies, nothing stops",
    text: "The pool keeps running in a degraded state, serving files by rebuilding the missing pieces on the fly. I swap in a fresh drive and ZFS resilvers — it copies back only the data that drive should hold — which takes a few hours for drives this size. Then the pool is whole again.",
  },
  {
    title: "Every block is checksummed",
    text: "ZFS stores a checksum with every block and verifies it on every read. If a drive quietly returns damaged data — the slow rot that old drives suffer from — the checksum catches it and ZFS repairs that block from parity before anything upstream ever sees it. A monthly scrub reads the whole pool for exactly this, so corruption is found while it is still fixable.",
  },
  {
    title: "What it does not protect against",
    text: "Raidz1 survives exactly one dead drive; a second failure before the rebuild finishes would take the pool with it. And it is not a backup: delete a file and it is deleted from all three drives at once. That is why the containers and VMs also get separate scheduled backups — RAID keeps things running, backups bring things back.",
  },
];

export const upkeep = [
  {
    title: "Backups",
    text: "Every container and VM is backed up on a weekly schedule in snapshot mode, so nothing has to stop while it runs, and several copies are kept.",
  },
  {
    title: "Snapshots before changes",
    text: "Upgrades start with a snapshot of the guest, which makes a bad update a rollback instead of a rebuild.",
  },
  {
    title: "ZFS scrubs",
    text: "The pool is scrubbed every month to catch and repair silent corruption while the data is still healthy.",
  },
  {
    title: "Trim and space watch",
    text: "Scheduled trims hand freed blocks back to the SSD pool, and an hourly check sends an alert when storage starts filling up.",
  },
  {
    title: "Patching",
    text: "The host and every guest get their updates in one weekly pass, with major version jumps held back for a deliberate upgrade.",
  },
];

export const lessons = [
  "Thin-provisioned storage fills up quietly. Watch how full the pool really is, not what each guest reports.",
  "Put bulk data on the big slow disks and keep the small fast disk for things that need it.",
  "A model that gives garbage on the GPU but clean output on the CPU is usually a build problem, not a model problem.",
];
