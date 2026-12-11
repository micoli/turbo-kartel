# Each player simulates their own kart

There is no game server; the host's browser runs the race, as in masquerader, from which the network layer is copied. Unlike masquerader, the host does not compute every movement: each player's browser simulates its own kart and reports its position, while the host owns the race (start, laps, standings, items) and drives the bots. Steering must respond instantly, and a host-authoritative kart would delay every turn of the wheel by a round trip between peers. We accept that a modified client could cheat, which is tolerable in a game played between friends.

## Considered Options

- Host-authoritative movement: cheat-proof, but guests feel the latency.
- Host-authoritative movement with client prediction and reconciliation: responsive and cheat-proof, but far more complex, and corrections are very visible when karts collide.
