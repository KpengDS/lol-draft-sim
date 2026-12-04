import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const VERSIONS_URL = 'https://ddragon.leagueoflegends.com/api/versions.json'
const CHAMPIONS_JSON_PATH = fileURLToPath(
  new URL('../src/data/champions.json', import.meta.url),
)
const DDRAGON_VERSION_PATH = fileURLToPath(
  new URL('../src/data/ddragonVersion.js', import.meta.url),
)

// Explicit role overrides for non-starter champions so flex/support/jungle roles stay accurate.
const ROLE_OVERRIDES = {
  Akshan: ['Mid', 'Top'],
  Ambessa: ['Top', 'Jungle'],
  Anivia: ['Mid'],
  Annie: ['Mid', 'Support'],
  AurelionSol: ['Mid'],
  Aurora: ['Mid', 'Top'],
  Belveth: ['Jungle'],
  Blitzcrank: ['Support'],
  Briar: ['Jungle'],
  Cassiopeia: ['Mid', 'Top'],
  Chogath: ['Top', 'Mid'],
  Diana: ['Jungle', 'Mid'],
  DrMundo: ['Top', 'Jungle'],
  Ekko: ['Jungle', 'Mid'],
  Elise: ['Jungle', 'Support'],
  Evelynn: ['Jungle'],
  Fiddlesticks: ['Jungle'],
  Fizz: ['Mid'],
  Galio: ['Mid', 'Support'],
  Gangplank: ['Top', 'Mid'],
  Garen: ['Top'],
  Hecarim: ['Jungle'],
  Heimerdinger: ['Mid', 'Top', 'Support'],
  Illaoi: ['Top'],
  Irelia: ['Top', 'Mid'],
  Ivern: ['Jungle'],
  Jhin: ['Bot'],
  Kassadin: ['Mid'],
  Katarina: ['Mid'],
  Kayle: ['Top'],
  Kayn: ['Jungle'],
  Kindred: ['Jungle'],
  Kled: ['Top'],
  KogMaw: ['Bot'],
  Lux: ['Support', 'Mid'],
  Malzahar: ['Mid'],
  MasterYi: ['Jungle'],
  Mel: ['Mid', 'Support'],
  Milio: ['Support'],
  Mordekaiser: ['Top'],
  Morgana: ['Support', 'Mid'],
  Naafiri: ['Mid', 'Jungle'],
  Nasus: ['Top'],
  Neeko: ['Mid', 'Support'],
  Nilah: ['Bot'],
  Nunu: ['Jungle'],
  Olaf: ['Top', 'Jungle'],
  Pantheon: ['Top', 'Jungle', 'Support', 'Mid'],
  Pyke: ['Support'],
  Qiyana: ['Mid', 'Jungle'],
  Quinn: ['Top'],
  Rammus: ['Jungle'],
  RekSai: ['Jungle', 'Top'],
  Rengar: ['Jungle', 'Top'],
  Riven: ['Top'],
  Ryze: ['Mid', 'Top'],
  Samira: ['Bot'],
  Senna: ['Support', 'Bot'],
  Seraphine: ['Support', 'Bot', 'Mid'],
  Sett: ['Top', 'Support'],
  Shaco: ['Jungle', 'Support'],
  Shen: ['Top', 'Support'],
  Shyvana: ['Jungle'],
  Singed: ['Top'],
  Smolder: ['Bot', 'Mid'],
  Sona: ['Support'],
  Soraka: ['Support'],
  Swain: ['Support', 'Mid', 'Bot'],
  TahmKench: ['Top', 'Support'],
  Talon: ['Mid', 'Jungle'],
  Taric: ['Support'],
  Teemo: ['Top'],
  Trundle: ['Top', 'Jungle'],
  Tryndamere: ['Top'],
  Twitch: ['Bot'],
  Udyr: ['Jungle', 'Top'],
  Urgot: ['Top'],
  Vayne: ['Bot', 'Top'],
  Veigar: ['Mid', 'Bot'],
  Velkoz: ['Support', 'Mid'],
  Vex: ['Mid'],
  Vladimir: ['Mid', 'Top'],
  Volibear: ['Top', 'Jungle'],
  Warwick: ['Jungle', 'Top'],
  Xerath: ['Support', 'Mid'],
  Yasuo: ['Mid', 'Top', 'Bot'],
  Yorick: ['Top'],
  Yuumi: ['Support'],
  Zac: ['Jungle', 'Top', 'Support'],
  Zeri: ['Bot'],
  Zilean: ['Support', 'Mid'],
  Zoe: ['Mid'],
  Zyra: ['Support', 'Jungle'],
}

const TAG_OVERRIDES = {
  Blitzcrank: ['Tank', 'Engage', 'CC'],
  Galio: ['Tank', 'Frontline', 'Engage', 'CC', 'Peel'],
  Ivern: ['Enchanter', 'Utility', 'Peel', 'CC'],
  Milio: ['Enchanter', 'Peel', 'Utility'],
  Morgana: ['Mage', 'Utility', 'CC', 'Peel'],
  Pyke: ['Assassin', 'Engage', 'CC'],
  Senna: ['Marksman', 'Utility', 'Poke', 'Scaling'],
  Seraphine: ['Mage', 'Enchanter', 'Utility', 'CC'],
  Shen: ['Tank', 'Frontline', 'Utility', 'Peel', 'Splitpush'],
  Sona: ['Enchanter', 'Utility', 'Scaling'],
  Soraka: ['Enchanter', 'Peel', 'Utility'],
  Taric: ['Tank', 'Enchanter', 'Peel', 'CC'],
  Vayne: ['Marksman', 'Hypercarry', 'Scaling'],
  Yuumi: ['Enchanter', 'Peel', 'Utility'],
  Zac: ['Tank', 'Frontline', 'Engage', 'CC'],
  Zeri: ['Marksman', 'Hypercarry', 'Scaling'],
}

const RIOT_CLASS_TO_ROLES = {
  Marksman: ['Bot'],
  Support: ['Support'],
  Mage: ['Mid'],
  Assassin: ['Mid'],
  Tank: ['Top'],
  Fighter: ['Top'],
}

function inferRoles(champ) {
  if (ROLE_OVERRIDES[champ.id]) {
    return ROLE_OVERRIDES[champ.id]
  }

  const roles = new Set()
  for (const riotTag of champ.tags ?? []) {
    const mapped = RIOT_CLASS_TO_ROLES[riotTag]
    if (mapped) {
      for (const r of mapped) roles.add(r)
    }
  }
  return roles.size > 0 ? Array.from(roles) : ['Mid']
}

function inferDamageType(champ) {
  const attack = champ.info?.attack ?? 0
  const magic = champ.info?.magic ?? 0
  const riotTags = champ.tags ?? []

  if (riotTags.includes('Marksman')) {
    if (magic >= 5 && attack >= 6) return 'Mixed'
    return magic > attack + 2 ? 'AP' : 'AD'
  }
  if (riotTags.includes('Mage')) {
    return attack >= 6 && magic <= 6 ? 'Mixed' : 'AP'
  }
  if (riotTags.includes('Support') && magic >= attack) {
    return 'AP'
  }

  const diff = Math.abs(attack - magic)
  if (diff <= 1 && attack >= 4 && magic >= 4) return 'Mixed'
  if (magic > attack) return 'AP'
  return 'AD'
}

function inferTags(champ, roles) {
  if (TAG_OVERRIDES[champ.id]) {
    return TAG_OVERRIDES[champ.id]
  }

  const tags = new Set()
  const riotTags = champ.tags ?? []
  const defense = champ.info?.defense ?? 0
  const magic = champ.info?.magic ?? 0

  if (riotTags.includes('Tank')) {
    tags.add('Tank')
    tags.add('Frontline')
    tags.add('CC')
  }
  if (riotTags.includes('Fighter')) {
    tags.add('Bruiser')
    if (defense >= 6) tags.add('Frontline')
    if (roles.includes('Jungle')) tags.add('Dive')
  }
  if (riotTags.includes('Mage')) {
    tags.add('Mage')
    if (magic >= 7) tags.add('Burst')
  }
  if (riotTags.includes('Assassin')) {
    tags.add('Assassin')
    tags.add('Burst')
  }
  if (riotTags.includes('Marksman')) {
    tags.add('Marksman')
    if ((champ.info?.attack ?? 0) >= 8) tags.add('Scaling')
  }
  if (riotTags.includes('Support')) {
    if (riotTags.includes('Tank')) {
      tags.add('Engage')
      tags.add('Peel')
    } else if (!riotTags.includes('Mage')) {
      tags.add('Enchanter')
      tags.add('Utility')
    } else {
      tags.add('Utility')
    }
  }

  if (tags.size === 0) tags.add('Utility')
  return Array.from(tags)
}

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`)
  }
  return res.json()
}

async function main() {
  const existingRaw = await readFile(CHAMPIONS_JSON_PATH, 'utf8')
  const existingList = JSON.parse(existingRaw)
  const curatedById = new Map(existingList.map((c) => [c.id, c]))

  const versions = await fetchJson(VERSIONS_URL)
  const latestVersion = versions[0]
  if (!latestVersion) {
    throw new Error('Could not determine latest Data Dragon version')
  }

  const ddragonUrl = `https://ddragon.leagueoflegends.com/cdn/${latestVersion}/data/en_US/champion.json`
  const payload = await fetchJson(ddragonUrl)
  const ddragonChamps = Object.values(payload.data)

  let preservedCount = 0
  let generatedCount = 0

  const merged = ddragonChamps.map((champ) => {
    const curated = curatedById.get(champ.id)
    if (curated) {
      preservedCount += 1
      return {
        id: champ.id,
        name: champ.name,
        roles: curated.roles,
        damageType: curated.damageType,
        tags: curated.tags,
      }
    }

    generatedCount += 1
    const roles = inferRoles(champ)
    return {
      id: champ.id,
      name: champ.name,
      roles,
      damageType: inferDamageType(champ),
      tags: inferTags(champ, roles),
    }
  })

  merged.sort((a, b) => a.name.localeCompare(b.name, 'en'))

  await writeFile(
    CHAMPIONS_JSON_PATH,
    `${JSON.stringify(merged, null, 2)}\n`,
    'utf8',
  )
  await writeFile(
    DDRAGON_VERSION_PATH,
    `export const DDRAGON_VERSION = '${latestVersion}'\n`,
    'utf8',
  )

  console.log(
    `Synced ${merged.length} champions from Data Dragon ${latestVersion} (${preservedCount} preserved, ${generatedCount} generated).`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
