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
  { label: "Bulk storage", value: "3 × 3 TB", note: "ZFS raidz1" },
  { label: "GPU", value: "RTX 5060 Ti", note: "16 GB, for local AI" },
];

export type Service = {
  name: string;
  group: string;
  what: string;
  use: string;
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
    name: "AI agent",
    group: "Local AI",
    what: "Assistant on top of the model",
    use: "An agent that uses the local model with tools, for chat and tasks that stay on my hardware.",
  },
  {
    name: "File share",
    group: "Storage",
    what: "Network file server",
    use: "Shared folders on the ZFS pool for the computers at home.",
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
