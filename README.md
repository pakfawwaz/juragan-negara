# Juragan Negara

A browser strategy game built on the Juragan engine: you run Indonesia's state enterprises from the nationalisation of the Dutch firms (2 January 1959) to 31 December 2024. Time runs at 1 second = 1 game hour, with speeds up to 1 second = 1 month.

## Run

Open `index.html` through a local server:

```
powershell -ExecutionPolicy Bypass -File serve.ps1
```

then visit http://localhost:8765/. `node server.js` also works.

## What differs from Juragan

- **Starting portfolio.** About twenty state companies after UU 86/1958: estates in Deli and East Java, Dharma Niaga, BNI, BRI, Bank Umum Negara, Bank Tabungan Pos, Bank Industri Negara (Bapindo from 1960), power and gas, the railway, PTT, Pegadaian, PPD and DAMRI buses, Bangka tin, forestry, salt, Permina, Pelni, Garuda, Semen Padang, pharmaceuticals, Hutama Karya and hotels.
- **More nationalisations in 1960.** Escomptobank (Bank Dagang Negara), NHM (merged with BRI as Bank Koperasi Tani dan Nelayan, split again in 1968 into BRI and Bank Exim), NILLMIJ (later Jiwasraya), the Dutch general insurers (Bendasraya, later Jasindo) and the trading houses (Tjipta Niaga, Pantja Niaga) join the portfolio. They come together again later: Bank Mandiri in 1998 (with Bapindo) and PPI in 2003.
- **Stock market from 1959.** The Jakarta exchange is open from the first day, with an old board of sixteen firms that were already trading in Indonesia (Unilever, Sampoerna, Gudang Garam, Astra, Bata, Goodyear, Gajah Tunggal, Tempo Scan, Ultrajaya, Bentoel, Matahari, Danamon, NISP, Delta Djakarta, Asuransi Bintang, Asuransi Ramayana; BII from May 1959, Multi Bintang from 1967). Unilever and Goodyear are suspended while under government control in 1965–67. When Bapepam reopens the exchange as the BEJ on 10 August 1977, old-board shares are re-registered at 1000 new shares for each old one. Later names list on their real IPO dates (Kalbe, Indofood, Astra Agro and others from 1989) with an offering on the IPO desk, and a company only shows on the quotes screen once it has listed. Listing these firms from 1959 is a game liberty: the 1950s board traded mostly bonds and Dutch shares.
- **House bank.** Kas Negara and each company choose where they bank: a private bank (Bank Sentosa) or one of your state banks. With a state bank, interest and fees stay in the group, the bank earns on the group money it lends on, and group credit is a little cheaper, up to the legal lending limit (20% of the bank's capital per borrower after Pakto 27). The Bank tab can move every state company to one bank at once.
- **Dana pensiun.** Any state company can found a pension fund (a Yayasan before UU 11/1992, then a DPPK). The founder pays a share of its payroll each month; staff with a funded pension work better. The fund can invest and can own companies of its own, which are not BUMN and do not count in your score. Supply contracts between the founder and those companies strengthen the fund, but they move value out of the state company and can be caught by a BPK audit.
- **Portfolio view.** The Companies tab groups companies into sector clusters, with subsidiaries folded under their parent. The list has search, filters (needs attention, losing money, PMN in progress) and sorting. The Portfolio overview shows headline figures, a "Needs attention" list (overdrafts, meetings waiting, loan arrears, underfunded pension funds, repeated losses, idle units) with a button for each item, and a table per cluster where payout policy, UMR raises and automatic meeting approval can be set for the whole cluster at once.
- **Company forms by era.** Djawatan/Perjan, PN (then Perum after UU 9/1969), and PT Persero. No new Perjan after UU 19/2003, and the remaining ones become Perum in 2005. Internally these keep the old `UD`/`CV`/`PT` codes.
- **Second founders.** A Persero can take a private partner, a provincial or regency government, or a foreign state available at the time (USSR until 1965, Japan, West Germany, France, the US from 1966, the Netherlands from 1968, Korea, Saudi Arabia, Singapore and others).
- **PMN.** The state cannot top up a company directly. A capital injection goes to the minister of finance (about a month), then to the DPR at the next APBN-P (July) or APBN (October) vote, then waits for a PP before the money arrives. Approval odds depend on the era, the reason, the company's results and its board. A state company in overdraft for two years is restructured by force, and that counts against you. Perjan deficits are covered by the department budget, which also counts against you.
- **PSO.** Electricity, fuel, rail, post, fertiliser, Bulog and hospitals sell at government tariffs. Part of the gap is paid back each month as subsidy.
- **History.** Renames and conversions (PNKA, PJKA, Perumka, KAI; Permina to Pertamina), splits (PLN/PGN 1965, Pos/Telkom 1965), purchases (Shell 1965, Indosat 1980, Inalum 2013, Freeport 2018), crises (Pertamina 1975, Bank Mandiri 1998), new entities (Askes 1968, Astek 1977, the RS Perjan in 2000) and hand-overs (RS Perjan to the Ministry of Health as BLU in 2005, Askes and Jamsostek to BPJS in 2014). The news feed covers 1959 to 2024.
- **Money of the day.** Amounts are shown and typed in old rupiah before the redenomination of 13 December 1965. Interest on bank balances is untaxed until Pakto 27 (October 1988).
- **Score.** Value to the state = state equity and the Kas Negara account, plus corporate taxes paid and enterprises handed over, less PMN received. It is compared with the 1959 portfolio kept at its real value and growing 3% a year. A player who does nothing ends close to 1×.

The macro series (inflation, exchange rate, rates, minimum wages, commodity prices) before 2000 are approximate reconstructions for play, not official data.
