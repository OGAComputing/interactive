// J277 revision, 1.3a Networks and topologies: the chunks, questions and mark schemes (data only).
// The page is drawn by ../exam-room.js and marked by ../exam-room-marking.js; every kind's data is
// documented in _templates/J277_Revision_checkers.js. Content from the Question-Engine organiser
// knowledge/ocr-j277/1-3a-networks-topologies.organiser.yaml; mark points modelled on OCR's own mark
// schemes (J277/01 2024 Q2c, 2025 Q4; J276/01 Nov 2020 Q2c-d), in our own words. Each open part names the
// scheme it follows (src); its mark points keep that scheme's **bold** words (key rules), and each refusal
// names the guidance line it comes from, or 'ours'. Schemes read with _teacher/j277-mark-schemes/ms_format.py
// (12 Dec 2026 audit: the TV notes were ours, so they became hints or the scheme's own NE).
//
// Each chunk is one pool of knowledge: a warm-up (try it, then read its card), then questions on that pool
// only. The last chunk combines pools 1–3 in one question.

export const PAPER = { code: 'J277/01', area: '1.3a', title: 'Networks and topologies', spec: '1.3.1' };

export const SPEC = {
  types: 'Types of network: LAN and WAN',
  hardware: 'Hardware to connect a LAN',
  topology: 'Star and mesh topologies',
  performance: 'Factors that affect network performance',
  roles: 'Client-server and peer-to-peer networks',
  internet: 'The Internet, hosting and the cloud',
};

export const UNLOCK = {};

export const GLOSSARY = [
  ['LAN', 'Local Area Network: a network over a small area, such as one building, using its own hardware.'],
  ['WAN', 'Wide Area Network: a network over a large area, linking networks that are far apart, using third-party hardware.'],
  ['bandwidth', 'How much data can be sent across a network each second.'],
  ['interference', 'Anything that disrupts a wireless signal, such as walls or other wireless networks.'],
  ['NIC', 'Network Interface Controller/Card: the hardware that lets a device connect to a network.'],
  ['MAC address', 'A unique address stored on a device\'s NIC that identifies it on a network.'],
  ['topology', 'The layout of how the devices on a network are connected.'],
  ['peer-to-peer', 'A network with no server, where all computers are equal and share their own files.'],
  ['client-server', 'A network where a central server manages files, security and services for the clients.'],
];

const SURGERY = `<p>A dental surgery has eight computers, two printers and four tablets, all in one building.
  The computers and printers are connected in a <b>star topology</b>.</p>`;

// Exam Rush (the early-finisher game) asks the page's own 1-mark items; these are extra quick-fire ones from
// the organiser. { q, a: the right answer, wrong: 1–3 others, lead?: a short question line, spec }
export const RUSH = [
  { spec: 'internet', q: 'Turns a domain name, such as bbc.co.uk, into an IP address.', lead: 'Which is it?', a: 'DNS', wrong: ['Web server', 'Router', 'Switch'] },
  { spec: 'internet', q: 'Stores a website and sends its pages to the browsers that request them.', lead: 'Which is it?', a: 'Web server', wrong: ['DNS', 'Client', 'NIC'] },
  { spec: 'internet', q: 'An organisation stores its website or files on another company\'s servers.', lead: 'What is this called?', a: 'Hosting', wrong: ['Peer-to-peer', 'Routing', 'Encryption'] },
  { spec: 'internet', q: 'The cloud is storage that is reached…', lead: 'Finish the sentence', a: '…over the internet, on servers owned by another company', wrong: ['…over a LAN, on a server in the same building', '…on a USB drive plugged into the computer', '…on the hard drive inside each computer'] },
  { spec: 'internet', q: 'The internet is…', lead: 'Finish the sentence', a: '…a worldwide collection of computer networks', wrong: ['…the same thing as the World Wide Web', '…a single LAN shared by every country', '…a program for viewing webpages'] },
  { spec: 'internet', q: 'Uniquely identifies a device, such as a web server, on the internet.', lead: 'Which address?', a: 'IP address', wrong: ['MAC address', 'Domain name', 'URL'] },
  { spec: 'performance', q: 'The delay between data being sent and it arriving.', lead: 'What is this called?', a: 'Latency', wrong: ['Bandwidth', 'Interference', 'Topology'] },
  { spec: 'performance', q: 'The amount of data that can be sent across a network each second.', lead: 'What is this called?', a: 'Bandwidth', wrong: ['Latency', 'Error rate', 'Hosting'] },
  { spec: 'performance', q: 'Wired or wireless: which is usually faster and more reliable?', a: 'Wired', wrong: ['Wireless'] },
  { spec: 'performance', q: 'More devices on the network at the same time means…', lead: 'Finish the sentence', a: '…more data collisions, so data has to be sent again', wrong: ['…more bandwidth for each of the devices', '…fewer errors, because the load is spread', '…the switch sends data to every device'] },
  { spec: 'types', q: 'A school\'s network that links its sites in three different towns.', lead: 'LAN or WAN?', a: 'WAN', wrong: ['LAN'] },
  { spec: 'hardware', q: 'Copper cable and fibre optic cable are examples of…', lead: 'Finish the sentence', a: '…transmission media', wrong: ['…network topologies', '…network protocols', '…wireless access points'] },
  { spec: 'roles', q: 'Best for a large organisation that needs central backups and security.', lead: 'Which network?', a: 'Client-server', wrong: ['Peer-to-peer'] },
  { spec: 'topology', q: 'In a full mesh, every device connects to…', lead: 'Finish the sentence', a: '…every other device', wrong: ['…one central switch', '…the router only', '…the device either side of it'] },
];

export const CHUNKS = [
  // ── 1. LANs and the hardware ─────────────────────────────────────────────────────
  {
    id: 'hw', title: 'LANs and hardware',
    warmup: [
      {
        id: 'w1a', label: '', kind: 'grid', spec: 'types', feeds: ['q1a'],
        stem: 'Tick (✓) one box in each row to show whether each statement describes a LAN or a WAN.',
        cols: ['LAN', 'WAN'],
        rows: [
          { id: 'w1a1', text: 'Covers a single building or site', a: 0 },
          { id: 'w1a2', text: 'Uses third-party infrastructure, such as telephone lines or satellites', a: 1 },
          { id: 'w1a3', text: 'The internet is the largest example', a: 1 },
          { id: 'w1a4', text: 'The hardware is usually owned and managed by the organisation using it', a: 0 },
        ],
        card: {
          title: 'LAN or WAN?',
          body: `<p>A <b>LAN</b> covers a <mark>small geographical area, such as one building or site</mark>, and uses the organisation's <mark>own hardware</mark>.</p>
            <p>A <b>WAN</b> covers a <mark>large geographical area</mark>, connecting LANs, and uses <mark>third-party infrastructure</mark> such as telephone lines or satellites. The internet is the largest WAN.</p>`,
          trap: '"Small" on its own doesn\'t say small what: say a small <i>area</i>, or one building.',
          trapSrc: 'ours',
        },
      },
      {
        id: 'w1b', label: '', kind: 'gaps', spec: 'hardware', feeds: ['q1b', 'q1c', 'q1d', 'q8a'],
        stem: 'Complete the description of the hardware in a LAN, using the words in the box. Not all words are used.',
        bank: ['switch', 'NIC', 'MAC address', 'router', 'wireless access point', 'IP address', 'server', 'URL'],
        text: 'Every device needs a [[NIC]] to connect to the network, and this holds the device\'s unique [[MAC address]]. In a star, each device connects to a central [[switch]]. A [[router]] connects the LAN to the internet. A [[wireless access point]] lets devices join without cables.',
        card: {
          title: 'The hardware in a LAN',
          body: `<ul>
            <li><b>NIC</b>: lets a device connect to the network; <mark>holds its unique MAC address</mark>.</li>
            <li><b>Switch</b>: <mark>connects the devices</mark> in a LAN; <mark>records each device's MAC address in a table</mark>, then <mark>sends data only to the device it is for</mark> (to all devices if the address isn't known yet).</li>
            <li><b>Router</b>: <mark>connects the LAN to the internet</mark> and forwards packets towards their destination.</li>
            <li><b>Wireless access point</b>: <mark>lets wireless devices join</mark> the network.</li>
            <li><b>Server</b>: stores files and data, and answers the clients' requests.</li></ul>`,
          trap: 'Connecting to the internet is the <b>router</b>\'s job. "It connects to the internet" never scores for a switch.',
          trapSrc: 'ER 2025/01 Q4ei',
        },
      },
    ],
    questions: [
      {
        id: 'q1', style: 'exam', title: 'The dental surgery', context: SURGERY,
        parts: [
          {
            id: 'q1a', label: '(a)', kind: 'short', spec: 'types', boxes: 2, lines: 2, src: '2025/01 Q4(a); J276 Nov 2020 Q2(a)',
            open: false, // closed: "Mark any two correct points as long as not contradicted"
            stem: 'Identify <b>two</b> reasons why the surgery\'s network is a LAN and not a WAN.',
            mps: [
              { id: 'area', text: 'Covers a small (geographical) area // one building/site', accept: ['one/single/same/small building/site/area/location/place/premises/surgery', 'small geograph', 'geograph small/limited', 'not wide/large/big area', 'not spread'] },
              { id: 'own', text: 'Uses its own / dedicated hardware // owned and managed by the surgery', accept: ['own/dedicated/private hardware/infrastructure/equipment/cables/devices/network', 'not/no/doesnt third_party/leased/rented/telecom', 'surgery own/owns/controls/manages'] },
              { id: 'join', text: 'It is **not connecting networks** (like a WAN does)', accept: ['not/doesnt/no connect/link/join other/separate/multiple/different networks/sites/buildings'],
                key: ['not/doesnt/dont/no/isnt/without connect/link/join network/networks/sites/buildings'] },
            ],
            refuse: [
              { m: 'fast/speed/quick', src: 'ours', why: 'Speed is not what makes a LAN. Say how big the area is, or who owns the hardware.' },
              { m: 'small/local', src: 'ours', why: 'Small what? Say a small area, such as one building.' },
            ],
          },
          {
            id: 'q1b', label: '(b)', kind: 'tick', spec: 'hardware',
            stem: 'Each computer has a unique MAC address. Tick (✓) <b>one</b> box to identify the hardware that holds it.',
            opts: [['nic', 'NIC'], ['switch', 'Switch'], ['router', 'Router'], ['wap', 'Wireless access point']],
            a: 'nic',
          },
          {
            id: 'q1c', label: '(c)', kind: 'short', spec: 'hardware', boxes: 1, perBox: 3, lines: 4, src: '2024/01 Q2(c)(iii)',
            open: { category: 'thing a switch does', fit: 'it must be the switch\'s job, not the router\'s (connecting to the internet is the router).' }, // "1 mark each to max 3 e.g."
            stem: 'Describe the role of the switch in the surgery\'s network.',
            mps: [
              { id: 'conn', text: 'Connects the devices together // lets them communicate', accept: ['connect/link/join devices/computers/nodes/printers/together/everything', 'devices/computers communicat'] },
              { id: 'recv', text: '**Receives** data from (all) the devices', accept: ['receiv/get/takes data/packet/frame/message'], key: ['receiv/get/take/accept/collect'] },
              { id: 'table', text: 'Records the addresses of connected devices in a table', accept: ['stor/record/keep/learn/remember/table address/mac', 'address table'] },
              { id: 'mac', text: 'Uses the MAC address of the devices', accept: ['=mac'] },
              { id: 'dest', text: 'Directs data **to destination** // only to the device it is for', accept: ['send/sends/direct/forward/transmit/deliver destination/intended/correct/right/recipient/only', 'only send/sends/direct/forward'],
                key: ['destination/intended/correct/right/recipient/meant/specific/particular/addressed/that_device/the_device/the_computer/its_for/it_is_for'] },
              { id: 'flood', text: 'If the address is not recorded, sends to all devices', accept: ['broadcast', 'unknown/not_known/not_found/not_recorded/doesnt_know all/every'] },
            ],
            refuse: [{ m: 'internet', src: 'ours', why: 'Connecting to the internet is the router\'s job, not the switch\'s.' }],
          },
          {
            id: 'q1d', label: '(d)', kind: 'table', spec: ['hardware', 'roles'],
            stem: 'Complete the table by identifying the hardware for each job in the surgery\'s network.',
            head: ['Job', 'Hardware'],
            rows: [
              ['Lets the tablets join the network without cables', { a: 'wireless access point|WAP|access point|wireless access points|wireless router' }],
              ['Connects the surgery\'s LAN to the internet', { a: 'router|a router|modem router|router modem' }],
              ['Sends data only to the device it is meant for in the star', { a: 'switch|a switch|network switch' }],
              ['Stores the patient records and answers requests from the other computers', { a: 'server|a server|file server|the server' }],
            ],
          },
        ],
      },
    ],
  },

  // ── 2. Star and mesh ─────────────────────────────────────────────────────────────
  {
    id: 'topo', title: 'Star and mesh',
    warmup: [
      {
        id: 'w2a', label: '', kind: 'grid', spec: 'topology', feeds: ['q2a', 'q3a', 'q3b', 'q8a'],
        stem: 'Tick (✓) one box in each row to show whether each statement describes a star or a mesh topology.',
        cols: ['Star', 'Mesh'],
        rows: [
          { id: 'w2a1', text: 'Every device connects to one central switch', a: 0 },
          { id: 'w2a2', text: 'Devices connect directly to one or more other devices', a: 1 },
          { id: 'w2a3', text: 'If the central device fails, the whole network fails', a: 0 },
          { id: 'w2a4', text: 'There is more than one route between devices', a: 1 },
        ],
        card: {
          title: 'Star and mesh topologies',
          body: `<p><b>Star</b>: every device connects to a <mark>central switch</mark>.
            Benefits: <mark>easy to add new devices</mark>; <mark>fewer data collisions</mark> (the switch sends data only where it is going); <mark>one cable or device failing doesn't affect the rest</mark>; less cable than a mesh.
            Drawback: <mark>if the switch fails, the whole network fails</mark> (a <mark>single point of failure</mark>); the switch costs extra.</p>
            <p><b>Mesh</b>: devices connect to one or more others, with <mark>many routes</mark> between them and <mark>no central switch</mark>.
            Benefits: <mark>no single point of failure</mark>; no switch to buy. Drawbacks: <mark>many more cables/connections</mark>; <mark>less central control</mark>, so less secure; uses more power.</p>`,
          trap: '"Faster" or "cheaper" on its own scores nothing. For a mesh, "faster" is never accepted: speed depends on the media.',
          trapSrc: 'ER 2022/01 overview',
        },
      },
      {
        id: 'w2b', label: '', kind: 'pairs', spec: 'topology', feeds: ['q3a', 'q3b'],
        stem: 'Match each point to the reason that explains it.',
        pairs: [
          { point: 'A star has fewer data collisions…', reason: '…because the switch sends data only to the device it is for.' },
          { point: 'A star relies on its switch…', reason: '…so if the switch fails, no device can communicate.' },
          { point: 'A mesh has many routes between devices…', reason: '…so if one cable breaks, data can take another route.' },
        ],
        decoys: ['…because a mesh is always faster than a star.', '…so a mesh needs a bigger central switch.'],
        card: {
          title: 'Point, then reason',
          body: `<p>A benefit or drawback earns its second mark with the reason that follows from it:</p>
            <ul><li>fewer collisions <mark>because the switch sends data only to the device it is for</mark></li>
            <li>relies on the switch <mark>so if it fails, nothing can communicate</mark></li>
            <li>many routes <mark>so if one cable breaks, data takes another route</mark></li></ul>`,
          trap: 'A reason that is true but doesn\'t follow from the point (or isn\'t true at all, like "a mesh is always faster") adds nothing.',
          trapSrc: 'ours',
        },
      },
    ],
    questions: [
      {
        id: 'q2', style: 'technique', title: 'You be the marker',
        parts: [
          {
            id: 'q2a', label: '', kind: 'marker', spec: 'topology', by: 'Jordan',
            q: 'Describe <b>one</b> benefit and <b>one</b> drawback of a mesh topology. [4]',
            scheme: [
              '1 mark for a benefit, 1 mark for its expansion; the same for the drawback.',
              'Benefits: more routes/paths between devices … so no single point of failure // no central switch needed … so lower cost.',
              'Drawbacks: many more connections/cables … which is impractical // less central control … so less secure.',
              'Do <b>not</b> accept faster/slower transmission on its own: it depends on the media and other factors.',
              'Speed, cheaper etc. on its own is NE (not enough).',
            ],
            answer: 'Benefit: it\'s faster, because there are more routes between the devices. Drawback: it is more expensive because you need loads of cables.',
            mps: [
              { id: 'b1', text: 'Benefit: "it\'s faster"', line: 4 },
              { id: 'b2', text: 'Benefit: "because there are more routes between the devices"', line: 2 },
              { id: 'd1', text: 'Drawback: "it is more expensive"', line: 5 },
              { id: 'd2', text: 'Drawback: "because you need loads of cables"', line: 3 },
            ],
            award: ['b2', 'd2'],
            why: {
              b1: 'No mark (line 4). "Faster" is on the do-not-accept list: speed depends on the media and many other factors.',
              b2: 'Mark (line 2). More routes/paths is a benefit on the scheme. A creditworthy point still scores even after a wrong one.',
              d1: 'No mark (line 5). "More expensive" on its own is not enough (NE): it doesn\'t say what costs more.',
              d2: 'Mark (line 3). More connections/cables is a drawback on the scheme, so Jordan gets 2 of the 4 marks.',
            },
          },
        ],
      },
      {
        id: 'q3', style: 'exam', title: 'The surgery\'s topology', context: SURGERY,
        parts: [
          {
            id: 'q3a', label: '(a)', kind: 'short', spec: 'topology', lines: 2, src: '2024/01 Q2(c)(ii)',
            stem: 'Give <b>one</b> benefit and <b>one</b> drawback to the surgery of using a star topology instead of a mesh topology.',
            // "1 mark for benefit e.g. … 1 mark for drawback e.g.", "Read whole benefit and award a valid benefit"
            boxes: [
              { label: 'Benefit', only: ['add', 'control', 'fast', 'collide', 'oneFails', 'cable', 'fault'],
                open: { category: 'benefit of a star over a mesh', fit: 'say what is better: faster or cheaper on its own is not enough, and the server has nothing to do with it.' } },
              { label: 'Drawback', only: ['spof', 'switchCost'],
                open: { category: 'drawback of a star compared with a mesh', fit: 'say what is worse: dearer on its own is not enough, and the server has nothing to do with it.' } },
            ],
            mps: [
              { id: 'add', text: 'Easier to add new devices', accept: ['eas/simple/quick add/connect/install/setup/set_up/expand'] },
              { id: 'control', text: 'Central device can monitor/control **transmissions** // data only sent to the device it is for', key: ['transmi/data/traffic/messag/packet/sent/send/sends'], accept: ['central/switch control/manage/monitor/direct', 'switch send/sends/direct only/destination/correct/right/intended', 'not sent/send every/all computers/devices'] },
              { id: 'fast', text: 'Faster data transmission', accept: ['fast/quick/speed/quicker data/transmi/transfer/send/sent/communicat'] },
              { id: 'collide', text: 'Fewer data collisions', accept: ['few/less/reduc/no collision/collide'] },
              { id: 'oneFails', text: 'If one device/connection fails, the rest still work', accept: ['one/single/a/1 device/computer/connection/cable/node/link fail/break/broke/down/stop still/rest/others/continue/unaffected/not_affect/keep'] },
              { id: 'cable', text: 'Less cost of **cables** // less cable needed', accept: ['less/fewer/cheaper/reduc/not_as_much cabl/cable/wir'], key: ['cabl/wire/wiring'] },
              { id: 'fault', text: 'Easier to find a fault (each device has its own cable)', accept: ['eas/simple/quick find/locat/identif/spot/fix/diagnos/troubleshoot/trace fault/problem/error/issue/break'] }, // ours: an "e.g." list
              { id: 'spof', text: 'If the switch fails, the whole network fails // single point of failure', accept: ['switch/central/hub fail/break/broke/down/stop/crash', 'single_point fail', 'rel/depend switch/central/hub'] },
              { id: 'switchCost', text: 'Extra cost of **central device/switch**', accept: ['cost/expens/buy/pay/price switch/central/hub'], key: ['switch/central/hub'] },
            ],
            refuse: [
              { m: 'fast/speed/quick/slow', ann: 'NE', src: '2024/01 Q2(c)(ii): "Speed, cheaper etc. on its own is NE"', why: '"Faster" on its own is not enough: say what is faster, e.g. faster data transmission.' },
              { m: 'cheap/cost/expens/money/price', ann: 'NE', src: '2024/01 Q2(c)(ii): "Speed, cheaper etc. on its own is NE"', why: 'Cheaper or dearer on its own is not enough: say what costs less or more, e.g. less cabling.' },
            ],
          },
          {
            id: 'q3b', label: '(b)', kind: 'explain', spec: 'topology', boxes: 1, per: 2, lines: 3, src: '2025/01 Q4(b)(ii)',
            open: { category: 'benefit of a mesh over a star', fit: 'it must say what is better for the surgery. Faster transmission is never accepted.' }, // "e.g."
            stem: 'Describe <b>one</b> benefit to the surgery of using a mesh topology instead of a star topology.',
            needExp: 'Good benefit. Now say what it means for the surgery: "…so if one cable breaks…".',
            mps: [
              { id: 'routes', text: 'More routes/paths between devices // no single point of failure',
                accept: ['more/many/multiple/other/another/alternative/extra route/path/connection/way', 'no single_point', 'not/doesnt rely/depend switch/central'],
                exp: [{ text: '…if one connection breaks, devices can still communicate // more reliable', accept: ['break/fail/broke/down/cut still/another/other/continue/carry', 'reliab/robust'] }] },
              { id: 'noSwitch', text: 'No **purchase/cost** of a central switch / device', accept: ['no/without/doesnt_need/dont_need/save/saves/dont_have/dont_buy switch/central'],
                key: ['purchas/cost/buy/pay/money/cheap/price/afford'],
                exp: [{ text: '…lower cost to install/maintain the network // no need to set up/connect to a central device', accept: ['install/maintain/maintenance/set_up/setup/setting_up/run', 'cheaper/lower/less cost/money/spend', 'connect central/switch'] }] },
              { id: 'scale', text: 'More scalable // can have more devices/connections', accept: ['scal', 'more/extra/lots/many devices/computers/nodes/connections add/join/connect/have'],
                exp: [{ text: '…easier to add devices // can add/remove nodes without affecting the others', accept: ['eas/simple/quick add/connect/join', 'without affect/impact/disrupt', 'add/remove node/device/computer'] }] },
              { id: 'latency', text: 'Decrease in latency // fewer collisions', accept: ['latenc', 'few/less/reduc collision/collide'],
                exp: [{ text: '…data can take a different (shorter / less busy) route', accept: ['different/other/another/shorter/quicker/less_busy route/path/way', 'route/path around'] }] },
              { id: 'area', text: 'Can cover a larger area // devices act as repeaters', accept: ['larger/bigger/wider/large area/distance/range/space', 'repeat/relay/pass_on/passes_on/forward'],
                exp: [{ text: '…the signal is passed on from device to device', accept: ['pass/relay/repeat/forward device/computer/node/on', 'device to device', 'reach/further/far/whole'] }] },
            ],
            refuse: [{ m: 'fast/speed/quick', src: '2025/01 Q4(b)(ii): "Do not accept faster/slower transmission speeds – dependent on media and many other factors"', why: '"Faster" is never accepted for a mesh: speed depends on the media and many other factors.' }],
          },
        ],
      },
    ],
  },

  // ── 3. Network performance ───────────────────────────────────────────────────────
  {
    id: 'perf', title: 'Performance',
    warmup: [
      {
        id: 'w3a', label: '', kind: 'gaps', spec: 'performance', feeds: ['q4a', 'q5a', 'q8a'],
        stem: 'Complete the description of what affects network performance, using the words in the box. Not all words are used.',
        bank: ['bandwidth', 'shared', 'wireless', 'interference', 'again', 'latency', 'MAC address', 'switch'],
        text: 'More [[bandwidth]] means more data can be sent each second. When more users are online at the same time, the bandwidth is [[shared]], so each device gets less. A [[wireless]] connection suffers from [[interference]] from walls and other networks, so data can be lost and has to be sent [[again]].',
        card: {
          title: 'What affects performance',
          body: `<ul>
            <li><b>Bandwidth</b>: more bandwidth <mark>so more data can be sent per second</mark>.</li>
            <li><b>Number of users / devices</b> at the same time: <mark>the bandwidth is shared</mark>, and there are <mark>more collisions</mark>.</li>
            <li><b>Transmission media</b>: wired is faster and more reliable than wireless; wireless suffers <mark>interference</mark> from walls and other networks.</li>
            <li><b>Distance / interference</b>: <mark>weaker signal</mark>, so <mark>errors, and data has to be sent again</mark>.</li></ul>
            <p>An Explain [4] needs: <b>factor</b> + <b>so… / because…</b>, twice.</p>`,
          trap: 'Name the factor itself. "The internet speed" on its own never earns a mark.',
          trapSrc: 'ours',
        },
      },
      {
        id: 'w3b', label: '', kind: 'pairs', spec: 'performance', feeds: ['q5a'],
        stem: 'Match each factor to the reason it changes the performance.',
        pairs: [
          { point: 'Many staff online at the same time…', reason: '…so the bandwidth is shared between more devices.' },
          { point: 'Thick walls between a tablet and the access point…', reason: '…so the signal is weaker and data has to be sent again.' },
          { point: 'Upgrading to a higher bandwidth…', reason: '…so more data can be sent each second.' },
        ],
        decoys: ['…so every device needs a new MAC address.', '…because a router connects the LAN to the internet.'],
        card: {
          title: 'Factor, then effect',
          body: `<ul><li>more users <mark>so the bandwidth is shared</mark></li>
            <li>walls / distance <mark>so a weaker signal, and data is sent again</mark></li>
            <li>more bandwidth <mark>so more data per second</mark></li></ul>`,
          trap: 'A true fact that doesn\'t explain the speed (e.g. what a router does) earns no expansion mark.',
          trapSrc: 'ER 2025/01 Q4cii',
        },
      },
    ],
    questions: [
      {
        id: 'q4', style: 'technique', title: 'Make it worth 2',
        parts: [
          {
            id: 'q4a', label: '', kind: 'tick', spec: 'performance',
            stem: 'Explain one reason why the surgery might choose a wired connection instead of wireless. [2]<br>Sam wrote: <i>"Wired is more reliable."</i> That earns 1 mark. Tick (✓) <b>one</b> box to show the ending that earns the second mark.',
            opts: [
              ['a', '…because cables are not affected by interference from walls or other networks.', 'Yes: it gives the reason, interference, so it expands the point.'],
              ['b', '…because a wired connection is a lot more reliable than a wireless one is.', 'No: this just says the same point again (repeat), so it adds nothing.'],
              ['c', '…because it is better, and lots of businesses use wired networks these days.', 'No: "better" is too vague, and what others use isn\'t a reason.'],
            ],
            a: 'a',
          },
        ],
      },
      {
        id: 'q5', style: 'exam', title: 'A slow network', context: SURGERY,
        parts: [
          {
            id: 'q5a', label: '', kind: 'explain', spec: 'performance', boxes: 2, per: 2, lines: 3, src: '2025/01 Q4(c)(ii)',
            open: false, // closed: "1 mark per bullet to max 2 for each factor" (bandwidth, number of users; the other factors are ours)
            stem: 'Explain <b>two</b> factors that could affect the performance of the surgery\'s network.',
            needExp: 'Good factor. Now explain how it changes performance, e.g. "…so less data can be sent each second".',
            mps: [
              { id: 'bw', text: 'Bandwidth', accept: ['bandwidth'],
                exp: [{ text: '…because more data is transferred **simultaneously** / **per second**', accept: ['data per/each/a second', 'more/less data at_once/same_time/simultaneous', 'more/less data sent/send/transmit/transfer/carried'],
                  key: ['simultan/same_time/at_once/at_the_same/per_second/each_second/a_second/every_second/per_sec'] }] },
              { id: 'users', text: 'Number of users/devices using the network at the same time', accept: ['more/many/number/lots/too users/devices/computers/people/staff/tablets', 'traffic/congest'],
                exp: [{ text: '…bandwidth is shared // more collisions', accept: ['shar bandwidth/network/connection', 'bandwidth split/divid/shar', 'collision/collide', 'congest', 'more data/traffic at_once/same_time/simultaneous', 'less bandwidth each/per'] }] },
              { id: 'media', text: 'Transmission media: wired vs wireless', accept: ['wireless/wifi/wi_fi slow/less/weak/interfer/signal/unreliab', 'wired/cable/ethernet fast/reliab/stable', 'transmission media/medium', 'type cabl/cable/connection/media', 'fibre/copper'],
                exp: [{ text: '…interference / signal loss / distance', accept: ['interfer', 'wall/obstruct/obstacle/floor', 'signal weak/strength/drop/lost/loss', 'distance/far/range', 'error/retransmi/resen/lost_packet'] }] },
              { id: 'interf', text: 'Interference / distance from the access point', accept: ['interfer', 'distance/far/range'],
                exp: [{ text: '…weaker signal, so data sent again', accept: ['wall/obstruct/obstacle/floor', 'signal weak/drop/lost/loss/strength', 'error/resen/retransmi/sent_again/send_again', 'packet lost/lose/drop'] }] },
              { id: 'errors', text: 'Error rate', accept: ['error rate', 'errors'],
                exp: [{ text: '…data must be sent again', accept: ['resen/retransmi/sent_again/send_again/re_sent', 'delay'] }] },
            ],
            refuse: [
              { m: 'internet', src: '2025/01 Q4(c)(ii): "Do not award references to Internet speed alone"', why: 'Internet speed on its own is never given a mark: name the factor itself, e.g. bandwidth or the number of users.' },
              { m: 'wifi/router', src: 'ours', why: 'Name the factor itself, e.g. bandwidth or the number of users, then say how it changes the speed.' },
            ],
          },
        ],
      },
    ],
  },

  // ── 4. Client-server and the cloud ───────────────────────────────────────────────
  {
    id: 'cloud', title: 'Client-server and cloud',
    warmup: [
      {
        id: 'w4a', label: '', kind: 'grid', spec: 'roles', feeds: ['q6a'],
        stem: 'Tick (✓) one box in each row to show whether each statement describes a client-server or a peer-to-peer network.',
        cols: ['Client-server', 'Peer-to-peer'],
        rows: [
          { id: 'w4a1', text: 'A central computer manages the files, security and backups', a: 0 },
          { id: 'w4a2', text: 'All of the computers are equal and share their own files', a: 1 },
          { id: 'w4a3', text: 'Clients send requests, and the server responds', a: 0 },
          { id: 'w4a4', text: 'There is no server', a: 1 },
        ],
        card: {
          title: 'Client-server and peer-to-peer',
          body: `<p><b>Client-server</b>: <mark>a server manages files, security, backups and updates</mark> in one place; <mark>clients send requests and the server responds</mark>. Suits a large organisation.</p>
            <p><b>Peer-to-peer</b>: <mark>no server, all computers are equal</mark>; <mark>each stores and shares its own files</mark>. Suits a few computers in a small home or office.</p>`,
          trap: 'Peer-to-peer has no server at all: a P2P answer that mentions "the server" loses the mark.',
          trapSrc: 'ours',
        },
      },
      {
        id: 'w4b', label: '', kind: 'tick', spec: 'internet', feeds: ['q7a'],
        stem: 'Tick (✓) <b>two</b> boxes to identify two drawbacks of storing files in the cloud.',
        opts: [
          ['net', 'You need an internet connection to reach the files'],
          ['hack', 'The data could be hacked or intercepted while sent'],
          ['any', 'The files can be reached from any device, anywhere'],
          ['backup', 'The provider makes automatic backups of the files'],
          ['kit', 'There is no need to buy and look after a server'],
        ],
        a: ['net', 'hack'],
        card: {
          title: 'The cloud: benefits and drawbacks',
          body: `<p>Drawbacks: <mark>needs an internet connection</mark>, so no access without one; <mark>data could be hacked, stolen or intercepted</mark>; <mark>ongoing subscription cost</mark>; <mark>provider could go down</mark>; may not know <mark>where the data is stored</mark> (Data Protection Act).</p>
            <p>Benefits: access from any device; automatic backups; storage easy to increase; no hardware to buy.</p>`,
          trap: '"Less secure" or "expensive" on its own is not enough: say what could happen, or what is paid.',
          trapSrc: 'ER 2025/01 Q4d',
        },
      },
    ],
    questions: [
      {
        id: 'q6', style: 'technique', title: 'Spot the slips',
        parts: [
          {
            id: 'q6a', label: '', kind: 'slips', spec: 'roles', by: 'Ali',
            q: 'Describe the differences between a client-server network and a peer-to-peer network. [4]',
            parts: [
              { id: 'q6s1', text: 'In a client-server network, one computer, the server, manages the files, security and backups.' },
              { id: 'q6s2', text: 'The clients send requests to the server, and it responds with the files or service they asked for.' },
              {
                id: 'q6s3', text: 'In a peer-to-peer network, every computer must connect through a central server.',
                fix: { a: 'a', opts: [
                  ['a', 'In a peer-to-peer network there is no server, and all of the computers are equal.'],
                  ['b', 'In a peer-to-peer network, every computer must connect through a central switch.'],
                  ['c', 'In a peer-to-peer network, the router does the job that the server would do.'],
                ] },
              },
              { id: 'q6s4', text: 'Each computer in a peer-to-peer network stores its own files and shares them with the others.' },
              {
                id: 'q6s5', text: 'Peer-to-peer is easier for a large organisation, because backups happen automatically on every computer.',
                fix: { a: 'b', opts: [
                  ['a', 'Peer-to-peer suits a large organisation, because every computer backs up its own files.'],
                  ['b', 'Client-server suits a large organisation, because backups and security are managed in one place.'],
                  ['c', 'Client-server suits a large organisation, because it does not need any network hardware.'],
                ] },
              },
            ],
          },
        ],
      },
      {
        id: 'q7', style: 'exam', title: 'Patient records in the cloud',
        context: '<p>The surgery is thinking of storing its patient records in the cloud instead of on its own server.</p>',
        parts: [
          {
            id: 'q7a', label: '', kind: 'explain', spec: 'internet', boxes: 2, per: 2, lines: 3, src: '2025/01 Q4(d)',
            open: { category: 'drawback of the cloud for the surgery', fit: 'it must be a drawback of keeping the records in the cloud. "Less secure" or "expensive" on its own is not enough.' }, // "1 mark each to max 5 e.g."
            stem: 'Explain <b>two</b> drawbacks to the surgery of storing its patient records in the cloud.',
            needExp: 'Good drawback. Now say what it would mean for the surgery, e.g. "…so staff could not see a patient\'s record".',
            mps: [
              { id: 'net', text: 'Needs an internet connection', accept: ['need/requir/without/no/lose/lost/depend/rel/only internet/connection/online/wifi', 'internet down/goes/stop/fail/cut/slow'],
                exp: [{ text: '…without it the records cannot be accessed // slow access', accept: ['cannot/cant/unable/wont/not/no access/open/get/see/view/reach/load', 'slow/delay access/load/download/open', 'wait/delay'] }] },
              { id: 'hack', text: 'Data may be hacked / stolen / intercepted / affected by a virus', accept: ['hack/stole/steal/intercept/breach/attack/virus/malware/leak'],
                exp: [{ text: '…personal/medical data exposed, against the Data Protection Act', accept: ['patient/personal/medical/sensitive/private/confidential', 'data_protection/law/legal/gdpr/fine/sued', 'identity/fraud/blackmail/sold/sell/misus'] }] },
              { id: 'control', text: 'No **control** over **security** // need to rely on the provider for security', accept: ['control/rel/depend/trust/up_to secur', 'provider/third_party/company/someone_else secur'],
                key: ['control/rel/depend/trust/up_to/provider/third_party/company/someone_else', 'secur'],
                exp: [{ text: '…if the provider\'s security is weak, patient records could be seen by others', accept: ['patient/personal/medical/sensitive/private/confidential', 'hack/stole/steal/intercept/breach/leak/seen/see/access', 'data_protection/law/legal/gdpr/fine/sued'] }] },
              { id: 'cost', text: 'Ongoing subscription/hosting cost', accept: ['subscri/monthly/yearly/ongoing/fee/rent/pay_every/keep_paying/per_month/annual'],
                exp: [{ text: '…cost grows with the amount of data / over time', accept: ['lot/large/more/much/grow/increas data/storage/record/space', 'long/over_time/forever/every_month/years', 'price/cost rise/increas/change'] }] },
              { id: 'down', text: 'The provider/servers could go down or close', accept: ['provider/company/server/servers/cloud down/fail/crash/outage/bust/close/offline/shut'],
                exp: [{ text: '…cannot access // could lose the records', accept: ['cannot/cant/unable/not/no access/get/see', 'lose/lost/delet record/data/file'] }] },
              { id: 'law', text: 'May go against the DPA / legislation // data may be misused (by the provider)', accept: ['dpa/data_protection/gdpr/law/legislat', 'misus/sold/sell/sells'],
                exp: [{ text: '…patient data is personal, so the surgery could be fined', accept: ['patient/personal/medical/sensitive', 'fine/sued/illegal/break/broke/against'] }] },
              { id: 'where', text: 'May not be clear where in the **world** the data is stored', accept: ['where/world/country/countries/abroad/overseas/location stor/kept/held/data/server'],
                key: ['world/country/countries/abroad/overseas/location/where'],
                exp: [{ text: '…it may be under other countries\' laws // may break the DPA', accept: ['law/laws/legal/dpa/data_protection/gdpr/rules', 'fine/sued/illegal'] }] },
              { id: 'access', text: 'Limited / no **control** over **access**', accept: ['control/choose/decide/manage access/who', 'provider/company/staff access/see'],
                key: ['control/choose/decide/manage/provider/company/limit/no_say', 'access/who/see'],
                exp: [{ text: '…staff at the provider could see patient records', accept: ['patient/personal/medical/sensitive/record', 'see/view/read/access/look'] }] },
              { id: 'backup', text: 'No **control** over **backup** // may not have (automatic) backups', accept: ['backup/back_up/backed/backups'],
                key: ['control/rely/depend/may_not/might_not/no/not/choose/decide/provider', 'backup/back_up/backed/backups'],
                exp: [{ text: '…data is not retrievable if it is lost', accept: ['lost/lose/delet/gone/destroy', 'retriev/recover/get_back/restore/forever/for_good'] }] },
              { id: 'space', text: 'May be a limited amount of storage', accept: ['limit/limited/maximum/max/run_out/full/not_enough storage/space/capacity/room'],
                exp: [{ text: '…pay more for extra space // records may not all fit', accept: ['pay/cost/more/upgrade/extra/buy', 'fit/room/run_out/full'] }] },
              { id: 'owner', text: 'Concerns over ownership of the data', accept: ['owner/ownership', 'who own/owns/controls data/record'],
                exp: [{ text: '…the provider may claim rights over / keep the patient data', accept: ['provider/company keep/use/claim/right/rights/sell', 'patient/personal/medical/sensitive'] }] },
              { id: 'login', text: 'Need to remember login details', accept: ['login/log_in/password/username/credential'],
                exp: [{ text: '…staff locked out if forgotten // details could be stolen', accept: ['forget/forgot/lock/lost/cannot/cant', 'stole/steal/hack/phish/guess'] }] },
              { id: 'train', text: 'Staff may need training', accept: ['train/teach/learn'],
                exp: [{ text: '…takes time / costs money', accept: ['time/cost/money/pay/expens/slow'] }] },
            ],
            refuse: [
              { m: 'secur/safe/risk', ann: 'NE', src: '2025/01 Q4(d): "MP3 just poor/low security is NE"', why: '"Less secure" on its own is not enough: say what could happen, e.g. the records could be hacked or intercepted.' },
              { m: 'cost/expens/price/money', src: '2025/01 Q4(d): "MP1 needs more than high cost, it needs identification of ongoing, cost for hosting etc."', why: '"Expensive" on its own doesn\'t earn it: say what is paid, e.g. a monthly subscription.' },
            ],
          },
        ],
      },
    ],
  },

  // ── 5. Put it together: hardware + topology + performance ────────────────────────
  {
    id: 'all', title: 'Put it together', combines: ['hw', 'topo', 'perf'],
    warmup: [
      {
        id: 'w5a', label: '', kind: 'pairs', spec: ['performance', 'hardware'], feeds: ['q8a'], pick: 'Pick a change',
        stem: 'Match each problem at the surgery to the change that would fix it.',
        pairs: [
          { point: 'The tablets in the back room keep losing their connection', reason: 'Add a second wireless access point nearer the back room' },
          { point: 'Everything slows down when all the staff are online at 9 am', reason: 'Upgrade the connection to a higher bandwidth' },
          { point: 'Thick walls block the wireless signal between some rooms', reason: 'Use wired connections for the computers that never move' },
        ],
        decoys: ['Give every computer in the surgery a new MAC address', 'Move all of the patient records onto a WAN'],
        card: {
          title: 'Putting the pools together',
          body: `<p>A question like this needs a fact from more than one pool: the <b>change</b> (hardware or topology) and its <b>effect</b> (performance).</p>
            <p>Write: <mark>change</mark> + <mark>so… (the effect on performance)</mark>. For example: <i>"Add a second wireless access point in the back room, <mark>so the tablets are closer to it and get a stronger signal</mark>."</i></p>`,
          trap: '"Make it faster" or "improve the Wi-Fi" names no change: say exactly what the surgery would do.',
          trapSrc: 'ours',
        },
      },
    ],
    questions: [
      {
        id: 'q8', style: 'exam', title: 'Fixing the network',
        context: `${SURGERY}<p>At busy times the network is slow, and the tablets in the back room keep losing their connection.</p>`,
        parts: [
          {
            id: 'q8a', label: '', kind: 'explain', spec: ['performance', 'hardware'], boxes: 2, per: 2, lines: 3, src: 'J276 Nov 2020 Q2(c)(ii), with expansions of ours',
            open: { category: 'change that improves the network\'s performance', fit: 'name the change itself, then say how it helps. "Reduce interference" on its own is not enough.' }, // "1 mark per way e.g."
            stem: 'Explain <b>two</b> changes the surgery could make to improve the performance of its network.',
            needExp: 'Good change. Now say how it helps: "…so the tablets get a stronger signal" or "…so more data can be sent each second".',
            mps: [
              { id: 'wap', text: 'Add another / move the wireless access point // booster', accept: ['add/extra/another/second/more/new access_point/wap/booster/extender/repeater', 'move/closer/nearer access_point/wap/router', 'booster/extender/repeater'],
                exp: [{ text: '…stronger signal // closer // less interference', accept: ['stronger/better/strong signal', 'closer/nearer/distance', 'less/fewer/no interfer', 'stop/fewer/less drop/disconnect/lose/losing'] }] },
              { id: 'wired', text: 'Use wired connections instead of wireless', accept: ['wired/cable/cables/ethernet/fibre'],
                exp: [{ text: '…no interference // more reliable // faster', accept: ['interfer', 'reliab/stable/consistent', 'faster/speed/more data/bandwidth'] }] },
              { id: 'bw', text: 'Upgrade to a higher bandwidth', accept: ['bandwidth', 'upgrade/faster/better internet/connection/broadband/package'],
                exp: [{ text: '…more data per second // copes with more users', accept: ['data per/a/each second', 'more data at_once/same_time', 'more/many users/devices/staff'] }] },
              { id: 'users', text: 'Reduce the number of users/devices at busy times', accept: ['fewer/less/reduc/limit/restrict users/devices/people/staff/tablets', 'stop/ban stream/download/video'],
                exp: [{ text: '…bandwidth shared between fewer devices', accept: ['bandwidth shar/split/less', 'more bandwidth each/per', 'less traffic/congest/collision'] }] },
              { id: 'clear', text: 'Remove obstructions / change channel or frequency', byExample: true, // "Remove obstructions // by example"
                accept: ['remove/move/clear obstruct/obstacle/wall/furniture/metal/cabinet/shelf/object', 'channel/frequency/ghz/band'],
                exp: [{ text: '…less interference, stronger signal', accept: ['interfer', 'signal stronger/better/block', 'other/neighbour network'] }] },
            ],
            refuse: [
              { m: 'reduc/less/lower/stop/fewer/avoid interfer', ann: 'NE', src: 'J276 Nov 2020 Q2(c)(ii): "Reduce interference is NE - they need to say how this can be achieved"', why: '"Reduce interference" is not enough: say how, e.g. move the access point closer or remove obstructions.' },
              { m: 'faster/better/improve/speed', src: 'ours', why: 'Name the change itself, e.g. add a second wireless access point, then say how it helps.' },
            ],
          },
        ],
      },
      {
        id: 'q9', level: 'challenge', style: 'exam', title: '★ Client-server',
        context: '<p>The surgery\'s computers are set up as a client-server network.</p>',
        parts: [
          {
            id: 'q9a', label: '', kind: 'explain', spec: 'roles', boxes: 2, per: 2, lines: 3, src: 'J276 Nov 2020 Q2(d), in reverse ("Accept reasonable points in reverse")',
            open: { category: 'reason client-server suits the surgery better than peer-to-peer', fit: 'it must be something a server does for the whole network that peer-to-peer can\'t.' }, // "1 mark per bullet to max 3 e.g."
            stem: 'Explain <b>two</b> reasons why the surgery should use a client-server network instead of peer-to-peer.',
            mps: [
              { id: 'backup', text: 'Backups made centrally', accept: ['backup/back_up/backed'],
                exp: [{ text: '…records not lost if a computer fails // no need to back up each computer', accept: ['lose/lost/fail/break/crash', 'each/every/individual computer/pc', 'automatic/one_place/centr'] }] },
              { id: 'sec', text: 'Security / logins / user access managed centrally', accept: ['secur/login/log_in/password/access_level/permission/user_access/anti_malware/antivirus/firewall'],
                exp: [{ text: '…only the right staff can see patient records', accept: ['only/certain/right/authoris/allow staff/users/dentist/receptionist/people', 'patient/personal/sensitive/confidential/medical', 'one_place/centr/whole/all_computers'] }] },
              { id: 'update', text: 'Software/updates installed centrally', accept: ['updat/install/software/upgrade'],
                exp: [{ text: '…once, for every computer, saving time', accept: ['once/every/all/each/whole/one_place', 'time/quick/eas'] }] },
              { id: 'files', text: 'Files stored centrally, so any computer can open them', accept: ['stor/kept/held centr/server/one_place', 'any/every/all computer/pc/device/room'],
                exp: [{ text: '…a record can be seen in any room', accept: ['any/every/all/different computer/pc/device/room', 'share/same/up_to_date'] }] },
            ],
          },
        ],
      },
    ],
  },
];
