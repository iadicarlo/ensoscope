/* ENSOscope "What's new" - single source of truth for the changelog.
 *
 * EDIT THIS ARRAY ONLY. It feeds both the full updates.html page and the short
 * teaser on the landing page, so the two can never drift apart.
 *
 * Deliberately a .js file and not data/updates.json: the monthly refresh runs
 * `rsync -a --delete data/ website/data/`, which would delete a hand-authored
 * JSON that the build does not regenerate.
 *
 * Newest entry FIRST. Fields:
 *   date  - ISO "YYYY-MM-DD" (rendered as "31 July 2026")
 *   tag   - one of: "New data" | "New feature" | "Fix" | "Forecast update"
 *   title - short plain-language headline
 *   items - one or more plain-language bullets
 */
window.ENSOSCOPE_UPDATES = [
  {
    date: "2026-11-26",
    tag: "New feature",
    title: "A clearer site, downloads that match it, and Europe no longer covered",
    items: [
      "Every page now opens with one sentence that gives its main result and its number, for example how likely a strong El Niño is, or how much rain fell in a country during a past event. Under it, four boxes give the other key numbers, each with what it measures, the period and the source.",
      "Where the two forecast models give different values, the site shows their range, such as 114 to 136% of normal, and names each model with its own value just under it. It never averages the two models.",
      "Sections are numbered, and every map and chart uses the same kind of legend. Maps of a difference from normal have one fixed colour scale for each variable and kind of map (forecast, latest season, past El Niño seasons), the same for every country and month, so a colour always means the same amount. The colours come in clear steps around a near-normal class and stay distinct for readers with red-green colour blindness; rain runs from 25 to 175% of normal, with 85 to 115% as near normal. Seasons are written in words, such as December to February.",
      "The menu is simpler, and Your country is the single place for a country's forecast, its regions and its downloads.",
      "The One-page summaries and Full analyses now match the site: the same colour scales and steps, regions with no data or no forecast hatched, and each forecast model in one colour throughout (SEAS5 dark grey, Météo-France sand). Where a map of rain in past El Niño seasons is near normal in every region, a sentence under it says so and gives the range.",
      "France, Germany, Greece, Italy, Portugal, Spain and the United Kingdom are no longer covered. El Niño and La Niña have only a weak and changeable influence on Europe's rain and climate, so these pages told their readers little. An old link to one of them opens the country chooser with a line saying so.",
      "No number shown before has changed for the countries that remain, on the site or in the downloads. What changes is the colour scale of some maps: the regional maps on Your country, the Forecast maps and the Event replay comparison no longer rescale for each country, month or pair, and the forecast maps and the downloads draw their colours in steps, so the same value can look lighter or darker than before, and the colour bars show different numbers along them.",
    ],
  },
  {
    date: "2026-11-26",
    tag: "New data",
    title: "Seasonal calendars and health studies for the seven new countries",
    items: [
      "Côte d'Ivoire, Benin, Togo, Lebanon and Sierra Leone take their planting, harvest and lean season from FEWS NET's seasonal calendars. Gambia and Guinea-Bissau, which FEWS NET does not cover, take theirs from FAO's crop calendars. Sierra Leone's FEWS NET calendar (2013) gives no planting dates, so those come from FAO's 2025 calendar, named as such.",
      "Peer-reviewed studies are added where one could be verified: cholera in Benin, Togo and Guinea-Bissau, Lassa fever in Sierra Leone, malaria in Gambia. None was found that holds for Lebanon or Côte d'Ivoire.",
      "The Full analysis now also lists studies of a disease in a country when that disease is not on the country's outbreak record: malaria in Gambia, Rift Valley fever in Uganda, and meningitis in Burundi, Djibouti, Madagascar, Malawi, Mauritania and Zambia.",
    ],
  },
  {
    date: "2026-11-26",
    tag: "Fix",
    title: "Whole-country values corrected for Lebanon and Guinea-Bissau",
    items: [
      "For Lebanon and Guinea-Bissau, added on 25 November, some whole-country values were wrong from 25 November until this release. Lebanon's rainfall was about 4% too low. Guinea-Bissau's maximum temperature was 0.1 to 0.8 °C too low, depending on the month, and its heat-stress days in past El Niño seasons were too high against normal by up to 4 days (2023-24 now reads +6 days, not +10).",
      "The cause: a coastal grid cell that is mostly sea (three for heat in Guinea-Bissau) was counted in the country average but not in its regions. Rain and temperature against normal moved by less than 2 points and 0.05 °C, because value and normal shifted together.",
      "The regions of both countries were right, and the other five countries added that day are not affected. The site pages and the downloads of both countries are corrected. Three countries added earlier have the same kind of coastal cell with a much smaller effect: Djibouti (maximum temperature by at most 0.07 °C in a monthly mean), Tanzania (maximum temperature by less than 0.003 °C) and the USA (rainfall unchanged to 0.01%). They are corrected with the December update.",
    ],
  },
  {
    date: "2026-11-25",
    tag: "New data",
    title: "Seven new countries: Côte d'Ivoire, Sierra Leone, Benin, Togo, Guinea-Bissau, Gambia and Lebanon",
    items: [
      "Each has the same record as the other countries: rainfall from CHIRPS and heat from ERA5 since 1981, every region, recorded disasters and outbreaks, the regional forecast issued in November 2026, a One-page summary and a Full analysis. The summary is in French for Côte d'Ivoire, Benin and Togo and in Portuguese for Guinea-Bissau.",
      "Their outline is drawn from their own regions, so every grid cell used is centred inside the country. The countries added before them still use a coarser outline until it is reviewed.",
      "Regions follow Natural Earth's boundaries, which are older than today's in three of them: Côte d'Ivoire has the 19 regions in use before 2011, Sierra Leone's North West Province is inside Northern, and Lebanon's Akkar and Baalbek-Hermel are inside North Lebanon and Beqaa.",
      "13 of their 61 regions show no forecast: all six regions of Gambia, Beqaa in Lebanon, Kouffo and Mono in Benin, and Gabú and Cacheu in Guinea-Bissau, where most of the land in the forecast grid cells is another country's; and Western Area in Sierra Leone and Bolama in Guinea-Bissau, most of which the forecast grid does not cover. Bolama, the Bijagós islands, has no rainfall cell either. Gambia shows no forecast for the country as a whole either, for the same reason as its regions.",
      "Planting, harvest and lean season, and the health evidence, are not added yet for these seven countries, and their summaries say so. They follow in a later update (added on 26 November 2026).",
    ],
  },
  {
    date: "2026-11-25",
    tag: "Fix",
    title: "No regional forecast where a region's forecast cells are mostly another country's land",
    items: [
      "The regional forecast is worked out on a grid of cells about 100 km across. Along a border one cell holds land of two countries, so a small region near a border could show a forecast that mostly described its neighbour.",
      "Where less than half the land in a region's forecast cells is its own country's, the region now shows no forecast, and the page says why. The sea does not count as land, and neither do lakes of 1,000 km² or more.",
      "This applies to 54 regions in 24 countries, among them Quneitra (Syria), nine districts of Uganda, five provinces of Burundi and seven districts of Malawi. Their observed rainfall and heat, their past events and the country's own forecast are unchanged.",
      "The line is sharp. Obock (Djibouti), Northern and Eastern Province (Rwanda) and Attapu (Laos) fall just under it; Dihok (Iraq), Derry (United Kingdom), Mohale's Hoek (Lesotho), Rutana (Burundi), Djibouti (Djibouti) and Ntoroko (Uganda) lie just above it and keep their forecast.",
      "The same rule holds for a whole country. It applies to Gambia, where a third of the land in the forecast cells is Gambian, so Gambia shows no forecast for the country as a whole either. Rwanda (0.53), Burundi (0.54) and Lebanon (0.55) lie just above the line.",
      "No other forecast value changes.",
    ],
  },
  {
    date: "2026-11-25",
    tag: "Fix",
    title: "The forecast comes first, and three display fixes in Event replay",
    items: [
      "Your country and Event replay now open with the forecast, ahead of the typical year and the season just past. On the Forecast page the headline and the first figure come before the model details.",
      "Once you choose a country, the country list folds to one line (\"Kenya, Change country\"), so the answer starts at the top of the page.",
      "In Event replay, the value under the pointer is now written on its own line under each chart. It used to sit in a box over the plot, which could hide the chart.",
      "In the reported disasters panel, the rainfall label has its own line above the plot. Notes and sources start right under their heading, and the section appears once a country is chosen.",
      "Every page opens with one plain sentence saying what it answers, every drop-down choice has a visible label, and Teleconnections, Hindcasts and Skill are direct links in the top menu.",
      "No number on the site changes with this update.",
    ],
  },
  {
    date: "2026-11-20",
    tag: "Fix",
    title: "Regional rain figures now exact, and one rule for dry months",
    items: [
      "Each region's rain was averaged from compressed map values. That moved monthly figures by 0.3 mm at the median and by up to 7 mm. Regional rain is now averaged from the CHIRPS values as they are.",
      "Grid cells that CHIRPS never observes, mostly coastal sea inside country outlines, were counted as 0 mm. Dakar read a third too dry, and the rain of 39 countries read slightly low: Trinidad, August 2025, is 342 mm, not 311 mm. These cells are now left out.",
      "In the downloads, 369 regional \"% of normal\" values for this season change, almost all by one point. The driest region named changes in Bangladesh, South Korea, Thailand and Yemen.",
      "Months that normally bring very little rain (under 8% of a region's yearly rain, or under 15 mm) now read \"dry months\" in every table, the forecast and the country page, instead of a percentage of almost nothing.",
      "The regional forecast was rebuilt on the exact figures. The rainy-season calendar is unchanged.",
      "Map values under the pointer in Event replay and the Forecast tab are stored rounded. They are now shown without decimals they did not have, with a line giving the rounding.",
    ],
  },
  {
    date: "2026-11-20",
    tag: "Fix",
    title: "Rainy months corrected in nine regions",
    items: [
      "The rainy months in the Typical year strips and the Calendar sheets are now worked out from each region's observed rain (CHIRPS) as it is, not from a rounded copy of it. Nine regions change by one month: Jervis Bay Territory (Australia), San Juan (Dominican Republic), Eure (France), Enna and Nuoro (Italy), Carazo (Nicaragua), Çorum (Turkey), Điện Biên (Vietnam) and Aden (Yemen).",
    ],
  },
  {
    date: "2026-11-19",
    tag: "New data",
    title: "A fixed normal for the observed ENSO index, and event peaks in degrees",
    items: [
      "In the observed ENSO index, the normal of each month is now the 31 years around it, kept inside 1980 to 2025. The end year stays at 2025 until 2031, then moves every five years. Until now the window ended at the latest month, so each update changed past values: October 2026 alone moved four event dates.",
      "The peak of an event is now its largest three-month anomaly in °C. Peaks now fall within one month of NOAA's for 24 of 25 events, against 13 before.",
      "The observed ENSO index, the ENSO meter and the skill tables now run to October 2026. They were held at September while this change was prepared.",
      "28 of the 39 periods in the event list change their start, end or peak month; no event is added or removed. Event replay, the seasonal maps, the skill page, the regional forecast and both downloads follow the new dates.",
      "Where a past season sat close to normal, a region's past El Niño label can change. Chari-Baguirmi in Chad, for example, now reads \"Tends drier (6 of 9)\" instead of \"Drier in 7 of 9\".",
    ],
  },
  {
    date: "2026-11-19",
    tag: "New feature",
    title: "A page for your country, a typical year, and links you can send",
    items: [
      "A new country page gathers in one place what ENSOscope holds for a country and each of its regions: the typical year, the latest observed season, the forecast for the next six months, past El Niño seasons and both downloads. Choose the country on the home page or under \"Your country\".",
      "Event replay now reads in one order, with a section menu. Click a region on the map to open it.",
      "A \"Typical year\" strip shows the rainy season of each region (CHIRPS, observed, 1982 to 2025) with the planting, harvest and lean seasons of the country. The agricultural calendars come from FEWS NET, from FAO GIEWS and the FAO Crop Calendar, or, where neither covers a country, from the modelled GGCMI crop calendar; the source is named under each strip. Kiribati and Puerto Rico have no agricultural calendar. The same calendar is a sheet in both downloads.",
      "\"Copy link\" gives a link to exactly what is on screen (country, region, event, month), to send to a colleague.",
    ],
  },
  {
    date: "2026-11-19",
    tag: "Fix",
    title: "Clearer words where nothing stands out",
    items: [
      "The regional forecast and both downloads no longer say \"no clear signal\". Where past El Niño seasons went both ways they now say \"no consistent direction\"; where a forecast model leans neither wetter nor drier they say \"no lean\" and why: its runs are split, or it has not told such seasons apart in the past.",
    ],
  },
  {
    date: "2026-11-19",
    tag: "Fix",
    title: "Full analysis: missing charts restored",
    items: [
      "In 17 of the 81 Full analysis PDFs published on 18 November, a page break dropped charts and left empty pages. Brazil lacked the ENSO forecast chart on page 1. Afghanistan, Burkina Faso, China, Colombia, the Dominican Republic, India, Indonesia, Iran, Japan, Mexico, Nigeria, the Philippines, Thailand, Uganda, the USA and Vietnam lacked the past seasons charts in \"This season\". All 81 are rebuilt and complete.",
      "In the One-page summaries, the Calendar sheet of the French downloads headed both June and July \"Jui\"; it now reads \"Juin\" and \"Juil.\". FAO crops now carry plain names, in the sheet's language (maize rather than corn, maïs in French).",
    ],
  },
  {
    date: "2026-11-18",
    tag: "Forecast update",
    title: "November 2026 forecast",
    items: [
      "ECMWF SEAS5 and Météo-France updated to the November 2026 start, with refreshed sea surface temperature maps and a new regional forecast for every country and region.",
      "Observed rain and heat now run to October 2026. The rain is CHIRPS's final October release.",
      "On Event replay, the current event now opens on its latest month with data.",
    ],
  },
  {
    date: "2026-11-18",
    tag: "Fix",
    title: "Where CHIRPS rain stops at 50 degrees, the site and the downloads say so",
    items: [
      "CHIRPS observes rain on land from 50°S to 50°N. Where a country or region reaches past that, its rain now comes with the number of grid cells it rests on, for example Santa Cruz in Argentina, rain on 353 of its 477 cells.",
      "Three regions have rain on under a quarter of their cells: Magallanes in Chile, Hessen in Germany and Nord in France. They now show no rain value, only \"not covered by CHIRPS\". Their heat values stay.",
    ],
  },
  {
    date: "2026-11-18",
    tag: "Fix",
    title: "One rule for past El Niño seasons in both downloads",
    items: [
      "The One-page summary now counts past El Niño seasons the same way as the Full analysis. For December to May this leaves out the short 1993 event, so the record holds 9 past seasons instead of 10. The wording changes in 17 of the 81 countries: Kenya, for example, now reads \"no clear signal\" instead of \"slightly wetter\".",
    ],
  },
  {
    date: "2026-11-18",
    tag: "New data",
    title: "A note on October 2026 rain in Argentina, Chile and Ethiopia",
    items: [
      "October 2026 was very wet in the central Andes and in Ethiopia's Somali region. Other rain datasets confirm a wet month but disagree on how much rain fell, so Event replay shows a short note whenever the view includes October 2026.",
    ],
  },
  {
    date: "2026-11-04",
    tag: "New feature",
    title: "A typical year for every region: rainy seasons, planting, harvest and lean season",
    items: [
      "On Event replay, a thin strip under each region's rainfall chart shows its typical year: the rainy season from CHIRPS observations everywhere, and planting, harvest and the lean season where FEWS NET or the FAO Crop Calendar gives them. The sources are named under the strip and on the Methodology page.",
      "The downloads gain the same calendar with the November update.",
    ],
  },
  {
    date: "2026-11-04",
    tag: "Fix",
    title: "Event replay tables show the record, not a rain forecast past it",
    items: [
      "The regional tables and sentences on Event replay now say \"above the record since 1982\" (or below) where a rain forecast goes past the wettest or driest season observed, as the rest of the site has done since 30 October. On the charts, such a forecast stops at the record and its label says so.",
    ],
  },
  {
    date: "2026-10-30",
    tag: "Fix",
    title: "Regional charts use the region's own normal; Burkina Faso by province",
    items: [
      "On Event replay, with a region selected, the dashed Normal line on every chart now shows that region's normal instead of the country's, and the month box shows this event's value instead of the normal.",
      "Burkina Faso's downloads and regional forecast now cover all 45 provinces, like every other country. Kadiogo's numbers were mixed with a wider area's; corrected.",
      "In the Full analysis, dry months now say so instead of printing a record.",
    ],
  },
  {
    date: "2026-10-30",
    tag: "Fix",
    title: "Rain forecasts beyond the record now show the record",
    items: [
      "Where a model's rain forecast goes beyond the wettest or driest season observed since 1982, the site and the downloads now say \"above the record since 1982\" (or below) with the record's value and year, instead of the model's number. In some places, such as the coast of Peru and Ecuador, the models forecast several times the record.",
      "Where the model also forecast too much or too little rain in past strong El Niño seasons, a line says so. The map hovers now follow the same comparability rule as the tables.",
    ],
  },
  {
    date: "2026-10-30",
    tag: "Fix",
    title: "Ecuador: Napo and Tungurahua show their own data",
    items: [
      "In Ecuador, the outlines of Napo and Tungurahua had each other's names in the map source we use, so each province showed the other's data. Event replay, the regional forecast and the Ecuador downloads now use the right outline for each.",
      "A new check confirms that every region's outline contains its regional capital, so a swap like this one cannot come back unnoticed. It found no other swap in the 79 countries it can test.",
    ],
  },
  {
    date: "2026-10-20",
    tag: "Fix",
    title: "Downloads where El Niño has a clear effect; regional table names its period",
    items: [
      "France, Germany, Greece, Italy, Portugal, Spain and Turkey no longer have country downloads, because El Niño's effect on their climate is weak and inconsistent. Their Event replay pages are unchanged.",
      "On Event replay, the regional forecast table now says which months it covers (the next 6 months) and that the Months menu changes the map only, and the menus no longer cut off their labels.",
    ],
  },
  {
    date: "2026-10-20",
    tag: "New feature",
    title: "The Full analysis download is now the full country report",
    items: [
      "The Full analysis link on Event replay now opens the full country report for analysts: this El Niño month by month against every past El Niño event, for the country and for every region, the regional forecast with its skill, the outbreak record, and a methods annex, with every table in the Excel workbook. Before, it opened the shorter country pack.",
    ],
  },
  {
    date: "2026-10-19",
    tag: "New feature",
    title: "A new look for every page, and outbreaks placed at their start",
    items: [
      "Every page has a new, simpler layout. Each chart line is labelled at its end, beside the chart, so labels never cross a line; the Skill page uses a purple scale; and captions say what a figure shows.",
      "Event replay now starts with the country, then its downloads, then the El Niño or La Niña event you want to replay.",
      "Outbreaks from WHO's Disease Outbreak News now start in the month WHO's report says the outbreak began, quoted from that report, in 25 of 406 cases; the others still start at WHO's first report.",
      "Yellow fever outbreaks known only by their year now carry a start month where a published report gives one. Records that look like outbreaks in animals only, or that are filed under the wrong place, are kept off the panel, and an outbreak held by two sources is shown once.",
      "Place names from the EM-DAT disaster database are shown in English, and garbled characters in them are repaired.",
      "Until CRED replies to our request, the country downloads no longer list EM-DAT records one by one. Their counts and charts still include them, and the outbreak panel on Event replay is unchanged.",
    ],
  },
  {
    date: "2026-10-19",
    tag: "Fix",
    title: "WHO's yearly malaria estimates removed from the country downloads",
    items: [
      "The country packs and the Full analysis no longer show WHO's yearly estimates of malaria incidence. They are national figures only, and they are not adjusted for bednets, seasonal malaria chemoprevention or vaccines, so a fall or a rise can reflect those programmes rather than the climate. Malaria outbreaks recorded in outbreak reports still appear in the outbreak list and on the Event replay.",
      "Where a whole-country figure covers only part of a country, the downloads now say so: rain for Germany as a whole, for instance, is the average of the 228 of its 726 grid cells with observed rainfall, because CHIRPS covers 50°S to 50°N. The regions without it say so in their own rows.",
    ],
  },
  {
    date: "2026-10-19",
    tag: "Fix",
    title: "One-page summaries: no table text cut off",
    items: [
      "In the PDF of some One-page summaries, the end of a long table cell, such as \"(beyond the record)\", was cut off at the bottom of its row, and in the Spanish summaries a column heading ran past the page edge. Rows now grow with their text and headings wrap inside their column. The Excel files were not affected.",
    ],
  },
  {
    date: "2026-10-18",
    tag: "New feature",
    title: "A forecast for every region, and two downloads per country",
    items: [
      "A regional forecast for the next six months, region by region, from the two forecast models (ECMWF SEAS5 and Météo-France System 9), each corrected against the observed record: rain, dry days, maximum temperature and heat-stress days. It shows on the Forecast page maps, on the Event replay for the El Niño under way, and in the downloads.",
      "A model's forecast is described only where its past forecasts matched what happened. Where the match is modest the tables say \"weak skill\"; where it is no better than chance they say \"no skill shown\" and give no forecast. On the maps, dots mark where the two models disagree. Where at least 9 in 10 runs of each model go past the wettest, driest or warmest season since 1982, the tables say so.",
      "Two downloads per country replace the country pack and the one-page sheet: a One-page summary for hospital and field teams (PDF and Excel, in English and the country's working language), and the Full analysis for analysts (PDF and Excel).",
      "How the regional forecast is made, and what it cannot tell, is on the Methodology page.",
    ],
  },
  {
    date: "2026-10-17",
    tag: "Fix",
    title: "Extreme El Niño: the rain test now uses observed millimetres",
    items: [
      "An extreme El Niño also needs heavy rain over the eastern Pacific, a Niño 3 rainfall anomaly of at least 5 mm a day. In the forecasts and in the past forecasts on the Skill page, that test had been applied to each run's rainfall in the model's own units instead of millimetres. Each run's rainfall is now first put on the observed scale of the month it forecasts, the way the sea temperature thresholds already worked.",
      "The October forecast now finds an extreme El Niño most likely through March 2027 (it said January 2027), on the Forecast page, the ENSO meter and the Event replay. The chance of a strong or extreme El Niño does not change: 100% in every month from October 2026 to March 2027, for both models.",
      "Country packs, forecast table: the most likely class is now extreme El Niño in every month for SEAS5 (it was strong from December 2026), and for Météo-France through February 2027, then strong El Niño in March 2027.",
      "Skill page: in the past months that were extreme, SEAS5 gave extreme 97% on average (it showed 91%) and Météo-France 78% (49%). All six of those months belong to one event, 1997 to 1998. In months that were only strong, the chance SEAS5 gave to extreme falls from 9% to 6%, and Météo-France's stays at 6%. The correlation maps do not change.",
    ],
  },
  {
    date: "2026-10-17",
    tag: "Fix",
    title: "Outbreak record and country packs: health records and literature rechecked",
    items: [
      "Cholera (Perez-Saez et al. 2022): months that two or more sources recorded had been left out, which split some outbreaks in two. They are back. A cholera run that began more than a month before the one record it overlaps, and lasted at most two years, is now shown once from its own start, with that record listed as also reported.",
      "WHO outbreak news: reports of meningococcal epidemics that the compilation filed as viral meningitis (1996 to 2002) were read one by one, and 27 now count as meningitis, so the 1996 to 1997 epidemic of the meningitis belt appears for Burkina Faso, Chad, Niger and Nigeria. An outbreak WHO reported on both sides of New Year is now shown once, and each outbreak is dated from the reports about that country only.",
      "Brazil: chikungunya and Zika keep one marker per state, but are now counted once per national wave (chikungunya 10 waves, not 65 markers; Zika 2, not 12).",
      "Across the 89 countries the timeline holds 2,043 disease markers (it held 2,045). For example DR Congo cholera 36 (was 37), and new markers for malaria in DR Congo (2024), meningitis in Zimbabwe (1997) and leptospirosis in Kenya (2004).",
      "Event replay: the list under the charts now keeps every record that ran during the window, also those that began before it, which start at the left edge. Zimbabwe's droughts of 1982 to 1984 and 1991 to 1995 now also appear in the later windows they ran into.",
      "Country packs: every literature line was checked again against the paper itself, and a line now appears only for countries inside the region the paper studied. Elsewhere the pack says that no peer-reviewed evidence was checked for that region. Each pack now lists only the papers it cites.",
    ],
  },
  {
    date: "2026-10-17",
    tag: "New data",
    title: "WHO malaria estimates in the country packs; WHO outbreak news through October 2026",
    items: [
      "Country packs: where WHO estimates that malaria is transmitted (59 of the 88 packs), the Diseases page and a new Malaria (WHO) sheet show WHO's yearly malaria incidence per 1,000 people at risk, with El Niño and La Niña months shaded. It is shown as a yearly estimate, never as outbreaks, and is not tested against ENSO.",
      "WHO Disease Outbreak News now comes from the compilation's release of 10 October 2026 (it was 14 August): five more reports, and no new outbreak of a disease we track. DR Congo's Ebola outbreak of 2026 now runs from May to October.",
      "From May 2026, a newly reported outbreak is shown only once a second, independent report (a ministry of health, OCHA or ReliefWeb, or WHO's Africa bulletin) confirms it. Five yellow fever outbreaks of June 2026 that rest on suspected cases only (Angola, Côte d'Ivoire, Gabon, Ghana and Nigeria) are held back until then; Angola, Ghana and Nigeria lose that marker.",
    ],
  },
  {
    date: "2026-10-17",
    tag: "New data",
    title: "Rain and heat observations through September 2026",
    items: [
      "Observed rainfall (CHIRPS) and temperature and heat stress (ERA5 reanalysis) now run through September 2026, one month further. The event replay, the regional series and the country packs and sheets include September.",
      "Earlier months are unchanged: the updated CHIRPS file matches the previous one day for day through August.",
    ],
  },
  {
    date: "2026-10-17",
    tag: "New feature",
    title: "ENSO meter under the header of every page",
    items: [
      "A thin strip under the header now says where ENSO stands: the latest month's conditions on a scale from extreme La Niña to extreme El Niño, since when they have held and, during an El Niño, the latest eastern Pacific rain against the 5 mm a day an extreme El Niño needs.",
      "It also gives the most likely class from the latest ENSO forecast, with a link to the Forecast page, and a link to how we measure this on the Methodology page.",
    ],
  },
  {
    date: "2026-10-17",
    tag: "Fix",
    title: "Heat stress on the first day of each month, over Asia and the Pacific",
    items: [
      "Heat stress (UTCI and WBGT) on the first day of every month, from 1981 to April 2026, was slightly underestimated over Asia and the Pacific. One of the inputs, the sunshine reaching the ground, was missing for the first hours of that day (00 to 06 UTC), which is the afternoon there. Those days now use all 24 hours, like every other day.",
      "On those days the daily maximum UTCI is now about 1.7 to 1.8 °C higher on average between 100°E and 150°E in the tropics, and WBGT about 0.1 to 0.2 °C higher; over Africa, Europe and the Americas almost nothing changes. Since only one day a month moved, a monthly count of heat-stress days rises by at most one day. Most countries do not change; Papua New Guinea, Kiribati, Indonesia and the Philippines gain about 0.2 to 0.3 days a month on average.",
      "The heat-stress maps, regional series and country packs built on these days have been rebuilt.",
    ],
  },
  {
    date: "2026-10-16",
    tag: "Fix",
    title: "Teleconnections: true values in the country table, and the past events behind them; packs gain a middle level",
    items: [
      "Teleconnections: the map files had been cut at the ends of the colour scale before they were saved, and the country table under the map averaged those cut values. For most countries nothing changes, but some values were too small: Vietnam, June to August, moderate El Niño, read +37.1 mm where past events averaged +90.7 mm, and the Philippines, December to February, strong El Niño, -40.6 mm instead of -47.6 mm. One reading changes: Madagascar, March to May, moderate El Niño, is +1.4 mm, heavier, not -0.5 mm, lighter. The files now hold the values as computed; the colours on the map do not change, and pointing at the map now shows the real number.",
      "Teleconnections: the table now names the past events behind each value and in how many of them the change went the way of the average, for example Kenya, September to November, strong El Niño: n = 4: 1986, 1991, 2015, 2023; heavier in 2 of 4. It also says what the value is: the heaviest 10-day rainfall over the whole season, one season per event (the one the event covers most), against the neutral-season average. The Event replay shows the same index month by month, so it reads smaller there and can differ in sign.",
      "Teleconnections and Event replay compare with two different references, and they now have two names: the maps use the neutral-season average (one past neutral season per neutral period), the Event replay and the country packs use normal (every neutral month). Both pages say so.",
      "Event replay: a line under the charts names the season the Teleconnections maps use for events that start late in the year, read from the map data, for example 2014-16: September to November 2015 and December 2015 to February 2016.",
      "Country packs and one-page sheets, in every language: a middle level between a consistent pattern and no clear signal. When 6 in 10 past El Niño seasons (60 to 69%) went one way and the median was below 95% or above 105% of normal, the sheet now says tends drier or tends wetter, in a lighter colour in the table. Honduras, November to January: tends drier, drier in 9 of 14 seasons, median 89% of normal. Kenya, November to January (wetter in 9 of 14, median 111%) now reads tends wetter instead of no clear signal.",
    ],
  },
  {
    date: "2026-10-16",
    tag: "Fix",
    title: "Corrections across the site: the country panel on Teleconnections, lead times, heat bands and wording",
    items: [
      "Teleconnections: the table under the map, now titled \"ENSO forecast and what past events did here\", read the average of the whole world map instead of the country picked, so for Kenya in September to November it said \"drier than normal\" when past El Niño seasons were wetter there. It now averages only the cells inside the country, weighted by area, uses the season each forecast month falls in and both forecast models, names the most likely class by the same rule as the Forecast page, and says how it decides \"no clear signal\". The table had also been hidden by a styling error; it now shows when you pick a country.",
      "Teleconnections: the colour bars of the heat-stress layers said \"UTCI 32 °C or more\" (and the same for WBGT and warm nights) on maps that count one band only, for example 32 to 38 °C. They now name the band, as the menu does. From the CESM2 climate model these layers are offered only as the change against neutral seasons, as the Methodology page explains; the absolute day counts come from ERA5 only.",
      "Skill page and Guide: lead L1 is the month the forecast is issued and L6 five months later, not \"next month\" and \"six months ahead\". The heatmap colours run from blue to red; the text no longer says \"greener\".",
      "Forecast page: the headline is now called the ENSO forecast, and the window it averages is named by its months (December 2026 to March 2027, L3 to L6). The chance of each class is the share of the forecast runs in it.",
      "Event replay: the line for the El Niño under way now says what the Forecast page says, from both models: an extreme El Niño is most likely through January 2027. Rainfall on the site is observed (CHIRPS); heat comes from the ERA5 reanalysis, and the pages now say so instead of calling both observed.",
      "Methodology: neutral months are those inside a catalogued neutral period, not every month outside an event; the neutral reference on the replay charts uses 15 to 22 years per calendar month, not 11 to 16; the heat bands are described as bands.",
      "Country packs and one-page sheets, in every language: where past El Niño seasons went no consistent way, the sheet now says \"no clear signal\" and counts the side most seasons fell on (Kenya, November to January: wetter in 9 of 14, median 111% of normal), instead of \"no large change\"; counts are of seasons, not years or episodes; the headline figures name the forecast months (October 2026 to March 2027) instead of \"next 6 months\", which on the same sheet means November to April; the forecast table's most likely class follows the Forecast page's rule.",
    ],
  },
  {
    date: "2026-10-16",
    tag: "Fix",
    title: "Daily maximum and minimum temperature now cover the whole day",
    items: [
      "Daily maximum and minimum temperature from ERA5, 1981 to 2026, are now the highest and lowest values of the whole day, 00 to 24 UTC. Until now they covered only 06 to 18 UTC, which misses the coolest hours of the night over Africa, Europe and Asia and the hottest hours of the afternoon over the Americas.",
      "Night temperatures over Africa, Europe and Asia and afternoon maxima over the Americas change most: minimum temperature is now about 2 to 3 °C lower on average over Africa and Asia and over Europe in summer (about 1 °C in a European winter, close to 5 °C in the Yemen highlands), and maximum temperature about 2 °C higher over North America and a few tenths of a degree to 0.7 °C higher over Central and South America. Maximum temperature over Africa and the Middle East is unchanged.",
      "Because every year moved together, anomalies and ranks change far less than the values. June to August 2026 is still the warmest since 1982 for maximum temperature in Haiti, in central Mali (Ségou and Mopti) and in the Yemen highlands, and the second warmest in the Honduran Dry Corridor and in both Burkina Faso zones; in La Paz, Bolivia it moves from 8th to 7th warmest. Warm-night counts are lower where the coolest hours of the night had been missed.",
      "Every map, regional series, heatwave and warm-night count and country pack built on them has been rebuilt, and the heatwave-day thresholds recomputed. Heat-stress days (UTCI, WBGT) and rainfall are not affected.",
    ],
  },
  {
    date: "2026-10-15",
    tag: "Fix",
    title: "Maximum and minimum temperature for May to August 2026 corrected",
    items: [
      "Daily maximum and minimum temperature for May to August 2026 had been computed differently from every earlier month of the ERA5 record: from another ERA5 temperature field, and over a different part of the day. Measured against the rest of the record, 2026 maximum temperature looked too warm, by about 1 °C over most of the Americas and by up to 4 °C in western North America, and minimum temperature looked 3 to 4 °C too cold over Europe, the Middle East and Africa east of 20°E.",
      "The four months are now computed exactly as the rest of the record is, and every map, regional series, count of warm nights and country pack that uses them has been rebuilt. Maximum-temperature anomalies and ranks for 2026 have come down across the Americas, by 1 to 2 °C in Honduras and in La Paz, Bolivia, for example, and by about half a degree to one degree over much of Asia, Europe and Australia; in parts of the Sahel they rose by a few tenths. Warm-night counts have gone up where minimum temperature had been too cold.",
      "Heat-stress days (UTCI) and rainfall were not affected.",
    ],
  },
  {
    date: "2026-10-15",
    tag: "New feature",
    title: "Country packs: heat named exactly, four maps, and a one-page sheet in four languages",
    items: [
      "Heat in the country packs is now named exactly: maximum temperature (the hottest point of each day) and heat-stress days (days with a UTCI of 32 °C or more, a \"feels like\" temperature combining air temperature, humidity, wind and sun), this season and in past El Niño years over the coming six months.",
      "The PDF and the Excel workbook show four maps side by side: rain and maximum temperature this season, and what past El Niño years did to rain and to heat-stress days over the coming months. A region-by-region table follows them.",
      "A one-page simple sheet (Excel) for hospital and field teams sits next to the PDF and Excel on the event replay page, in English and, for the countries that work in them, French, Spanish or Portuguese.",
    ],
  },
  {
    date: "2026-10-15",
    tag: "Fix",
    title: "Regional records now include every year from 1982",
    items: [
      "The monthly maps and the province and district records in the event replay now hold every month from January 1982. Three years, 1990, 2012 and 2013, had been missing because no El Niño or La Niña replay reached them.",
      "Ranks such as \"second driest on record\" in the regional tables and the country packs are now counted against the full record. All three years were neutral, so they are also back in the normal that every anomaly is measured against. Some ranks and normals have moved slightly as a result.",
    ],
  },
  {
    date: "2026-10-15",
    tag: "Fix",
    title: "Country packs: El Niño and the Sahel, and stricter outbreak flags",
    items: [
      "The packs for Mauritania, Senegal, Mali, Burkina Faso, Niger, Chad, Sudan and Nigeria now include a short note on what research says about El Niño and the Sahel: it tilts the odds slightly towards a drier rainy season but explains only about a tenth of the year-to-year change in rainfall, the link has changed over the decades, and the Mediterranean and the tropical Atlantic matter about as much as the Pacific or more. Every statement cites a peer-reviewed paper, in English and, for French-speaking countries, in French.",
      "A pack now says an outbreak \"began in El Niño months more often than chance would suggest\" only when there are at least 8 outbreaks and a statistical test supports it. Smaller differences are described as possibly due to chance.",
      "The cholera line now states only what Moore et al. (2017) found: in El Niño years cholera in Africa shifted towards East Africa.",
    ],
  },
  {
    date: "2026-10-15",
    tag: "New data",
    title: "Six more countries: Mauritania, Namibia, Djibouti, Lesotho, Eswatini and Kiribati",
    items: [
      "The event replay, the sub-national tables and the country packs now cover 89 countries. The six new ones have the same rainfall and heat records from 1981, their provinces and districts, and their recorded disasters and outbreaks.",
      "Kiribati covers the Gilbert Islands, Tarawa included. The atolls are smaller than one grid cell, so its figures come from the cells around the islands, and its heat figures follow the air over the surrounding sea. The methodology page explains how.",
      "Sub-national heat figures for Burkina Faso, Ecuador, Ghana, Japan, Nicaragua, Rwanda and Yemen were read from grid cells placed slightly off their true positions. They are now right, and the country packs have been rebuilt with them.",
    ],
  },
  {
    date: "2026-10-15",
    tag: "Fix",
    title: "Every province and district now has its own figures",
    items: [
      "Small provinces and districts were missing from the sub-national tables and the country packs: 620 of them across 62 countries, among them 11 of Malawi's 28 districts (the whole south, Blantyre included), 13 of Burundi's 17 provinces and most capital districts. They now have figures, averaged over the grid cells that overlap them, and the table says so.",
      "Trinidad and Tobago now has sub-national figures, and the United Kingdom all 232 of its local areas instead of 53 (heat only there: the United Kingdom lies north of the rainfall data).",
      "Some boundary names were wrong: Karonga in Malawi appeared as a second Chitipa, and a few others were mislabelled in Afghanistan, Uganda, England, Mozambique and the Philippines. They now carry their right names.",
    ],
  },
  {
    date: "2026-10-14",
    tag: "New feature",
    title: "Event replay gets its own tab, and the guide is refreshed",
    items: [
      "Event replay now has its own tab next to Forecast, and the front page leads to it: pick a past El Niño or La Niña and a country, and see what it did month by month, with the floods, droughts, heat waves and outbreaks recorded at the time.",
      "The address of the event replay page now keeps the event and country you chose, so you can send someone straight to the same view.",
      "The guide now covers the event replay and the country packs. The walkthrough video is gone, because it showed an older version of the site.",
      "Outbreak records from sources that allow it (WHO Disease Outbreak News, and DATASUS for Brazil) will be part of the archived version on Zenodo from the next release.",
    ],
  },
  {
    date: "2026-10-14",
    tag: "New feature",
    title: "A country pack for every country, as PDF and Excel",
    items: [
      "On the event replay page, each country now has a downloadable pack: what the coming 3 and 6 months may bring, in plain words, with maps of rain and heat by region, charts of the forecast and of this season against every past year, and the outbreak record by disease.",
      "Each pack starts with a short guide for readers who are not climate scientists, and every chart has a line explaining how to read it. Statements about health cite peer-reviewed studies only.",
    ],
  },
  {
    date: "2026-10-14",
    tag: "New data",
    title: "More yellow fever outbreaks, dated from WHO, PAHO and published reports",
    items: [
      "We traced the original reports behind the yellow fever records of Shearer et al. (2018) and kept a month only where a report states it or two sources agree. That adds 91 yellow fever outbreaks to the timeline, and 15 outbreaks already shown now list these reports too.",
      "Outbreaks in the timeline list now link to their source where one exists: the report itself for these yellow fever outbreaks, and the dataset for the other outbreak sources.",
    ],
  },
  {
    date: "2026-10-14",
    tag: "New feature",
    title: "ENSOscope can now be cited with a DOI",
    items: [
      "Each monthly update is now archived on Zenodo with its own DOI, so a report can cite the exact version it used. The DOI 10.5281/zenodo.23366523 always points to the latest version and is linked at the bottom of every page.",
    ],
  },
  {
    date: "2026-10-14",
    tag: "New data",
    title: "Observed sea temperatures now run to September 2026",
    items: [
      "The observed Niño line now reaches September 2026. NOAA's data server has been refusing downloads since 13 October, so the newest months come straight from the producers: sea temperature from the Japan Meteorological Agency and rainfall from NOAA's NCEI archive. We checked them against NOAA's copies on the months both hold before using them.",
      "With JMA's corrected November 2025 data, the 2025-26 La Niña now peaks in October 2025 rather than November. No other El Niño or La Niña event changed.",
      "Disaster records from EM-DAT now carry the full credit EM-DAT asks for, and the data files no longer include death counts, which the timeline never showed.",
    ],
  },
  {
    date: "2026-10-13",
    tag: "New data",
    title: "Dengue outbreaks worldwide, from WHO's global dengue surveillance",
    items: [
      "The outbreak timeline on the replay tab now shows dengue outside Brazil, from WHO's national surveillance data (from 2007 in Asia, 2014 in the Americas).",
      "A month counts as an outbreak when a country's cases are far above its usual level for that month, the same strict rule used for Brazil's leptospirosis. An outbreak already on the timeline from another source is shown once.",
    ],
  },
  {
    date: "2026-10-13",
    tag: "Forecast update",
    title: "October 2026 forecast",
    items: [
      "ECMWF SEAS5 and Météo-France updated to the October 2026 start, with refreshed sea surface temperature maps.",
      "Both models keep El Niño at 100% through March 2027. SEAS5 has it at extreme strength through November and strong after that; Météo-France keeps it extreme through January.",
    ],
  },
  {
    date: "2026-10-02",
    tag: "New data",
    title: "Leptospirosis, leishmaniasis and hantavirus in Brazil, from DATASUS",
    items: [
      "Brazil's outbreak timeline now also reads DATASUS, the national notification system (SINAN): every notified case of leptospirosis since 2000, visceral and cutaneous leishmaniasis, and hantavirus, by state and month.",
      "These diseases are present every year, so a month is marked as an outbreak when a state's cases exceed the usual level for that calendar month by four standard deviations, a strict version of the control diagram Brazil's surveillance uses. That gives 140 state outbreaks since 2000, and it picks out the leptospirosis that followed the floods in Rio Grande do Sul in May 2024, Santa Catarina in November 2008 and Pernambuco in June 2022.",
      "Malaria is left out of this source: outside the Amazon it is mostly caught elsewhere, and the Amazon reports to a separate system."
    ]
  },
  {
    date: "2026-10-02",
    tag: "New data",
    title: "WHO outbreak reports worldwide, and dengue and Zika in Brazil, on the event replay tab",
    items: [
      "The outbreak panel now includes WHO's Disease Outbreak News from 1996 to August 2026, as compiled by Torres Munguia et al. (2022), for the climate-sensitive diseases the panel tracks: cholera, dengue, yellow fever, meningitis, chikungunya, Zika, Rift Valley fever, plague, Ebola, Marburg, Lassa fever, hepatitis E, hantavirus and malaria. That adds 430 outbreaks, and 235 already shown from another source now say WHO reported them too. Each is placed in the month of WHO's first report, usually some weeks after the outbreak began.",
      "Reports about a case picked up abroad or about an overseas territory are left out when WHO's title says so: France's 2026 Ebola entry, a doctor evacuated from the DR Congo, and its yellow fever reports from French Guiana. A few imported cases with plain titles remain, such as Ebola in Spain and the United States in 2014.",
      "Brazil's timeline adds dengue (2010 to 2026) and Zika (2015 to 2024) from InfoDengue. Chikungunya and Zika now show one marker per state rather than one per wave, so the 2016 epidemics show which states were hit. Dengue reaches nearly every state every summer, so it keeps one marker per wave, listing the states where most of the population lived above the epidemic threshold."
    ]
  },
  {
    date: "2026-09-28",
    tag: "New data",
    title: "Chikungunya epidemic waves in Brazil on the event replay tab",
    items: [
      "Brazil's timeline now shows its chikungunya epidemics, from InfoDengue (Fiocruz and FGV, with the Ministry of Health), which tracks every one of Brazil's 5,570 municipalities week by week. EM-DAT holds none of them.",
      "A month counts when municipalities above their own epidemic threshold hold at least 3 per cent of Brazil's population, about six million people. That gives ten waves from 2016 to 2026, each two to six months long, among them the 2016 epidemic across the Northeast and the 2024 wave through Minas Gerais and Espirito Santo.",
      "Unlike the other added outbreaks, each wave names its places: the states where at least a tenth of the population lived in municipalities above the threshold, listed with the wave on the timeline."
    ]
  },
  {
    date: "2026-09-28",
    tag: "New data",
    title: "Meningitis outbreaks from the WHO weekly bulletins on the event replay tab",
    items: [
      "The outbreak panel now reads the WHO West Africa weekly meningitis bulletins, 350 of them from 2014 to 2026, which report every week how many districts in each country crossed the WHO epidemic threshold. Meningitis returns every dry season across the African meningitis belt, so a month is marked as an outbreak only when at least one district crossed that threshold, the point at which WHO triggers a response.",
      "That adds 51 meningitis outbreaks EM-DAT does not hold, in 11 of the tab's countries, among them Niger, Nigeria, Chad, Burkina Faso and Ghana. Five outbreaks both sources hold, among them Niger 2015 and Nigeria 2017, are shown once and now say they were reported by both. Like the cholera outbreaks, they sit on the timeline but not on the map.",
      "The bulletins are published as PDFs only. Every table was read out of them and checked against the bulletin's own printed total; four bulletins that do not add up to their own printed total, or print none, were left out rather than guessed at. From 2023 the bulletins could not all be found: 8 of the 26 season weeks of 2023 and 14 of 2024 are held, so an outbreak in a missing week may not show."
    ]
  },
  {
    date: "2026-09-21",
    tag: "New data",
    title: "Cholera outbreaks from a second source on the event replay tab",
    items: [
      "The outbreak panel now draws on a second source for cholera: the compilation behind Perez-Saez et al. (2022), which holds cholera month by month for sub-Saharan Africa from ministries of health, WHO, MSF, ProMED and ReliefWeb. It marks the months when cholera ran above its usual local level, and adds 118 outbreaks that EM-DAT does not hold, across 22 countries.",
      "An outbreak both sources hold is shown once: 160 EM-DAT events now say they were reported by both. The added outbreaks sit on the timeline but not on the map, because the compilation names districts we do not hold boundaries for.",
      "It runs from 1980 to 2021, most of it 2000 to 2020. Fifteen of its countries, most of them in West Africa, are not on the tab yet."
    ]
  },
  {
    date: "2026-09-21",
    tag: "Fix",
    title: "Every teleconnection map now picks its past seasons the same way",
    items: [
      "The four layers behind the Teleconnections maps, observed rainfall, observed heat, and the CESM2 model's rainfall and heat, each had their own way of deciding which season a past event contributes. They now share one rule: the event, or the neutral period, must span every month of the season, it contributes one season even when it lasted several years, and that season must have at least 90 per cent of its days in the record.",
      "The observed rainfall maps change most. Every event had been cut at the first day of its last month, so 10 of the 110 event-seasons were missing most of a month, among them the moderate El Niños of 1994-95 and 2002-03 in December to February and the extreme El Niño of 1982-83 in March to May. The heaviest rain and the longest dry spell are both measured over the season, so a season with a month missing understates both. Those events now count in full. The 2025-26 La Niña, which the December to February rainfall maps held on December 2025 alone, is left out until its whole season is in the record, as the heat maps already did. The December to February strong and extreme El Niño rainfall maps do not move: none of those events, and none of the neutral years they are compared with, ended inside that season.",
      "In the CESM2 model, neutral years are now chosen exactly like events (the rainfall layer used to require them to last five months), and the heat layer uses one season per event, as the rainfall layer always did. A defect that dated the heat layer's ENSO classification one month late was fixed on the way."
    ]
  },
  {
    date: "2026-09-18",
    tag: "Fix",
    title: "Clicking a region on the event replay map picked the wrong one",
    items: [
      "Clicking California on the event replay map selected Florida, and a few other regions did the same. A tiny island outline in the map data was drawn inside out, which left it invisible but gave it an area covering the whole map, so it caught every click. Every outline is now checked for this before it is served.",
      "For four days after the 14 September switch, the observed rainfall maps on the Teleconnections tab were still built on the old classification while the heat maps beside them had moved: a December to February strong El Niño map was built from 3 events where the catalogue has 4. They were rebuilt on 18 September, and the rebuild now includes them so it cannot happen again."
    ]
  },
  {
    date: "2026-09-14",
    tag: "Fix",
    title: "ENSO classification moved to the relative index and NOAA's episode rule",
    items: [
      "Every ENSO index on the site is now a relative index: the Pacific box minus the tropical mean of the same month, the index NOAA and WMO use. The previous method removed global warming with a fitted curve, and by 2026 that curve ran about a third of a standard deviation too warm, which is why the site briefly said August 2026 had passed the 1997-98 peak. It had not. On the relative index August 2026 reads +2.4, level with the biggest events on record, against +2.65 at the 1997-98 peak.",
      "Events are now found with NOAA's own episode rule, written in standard deviations so that observations and models stay comparable, and multi-year La Niñas such as 1998-2001 and 2020-2023 are single events that keep their pieces. The catalogue holds 25 events since 1980: the 2016 La Niña is back, and two marginal La Niñas that last four seasons on our SST product instead of five are gone. Every change was checked against NOAA's published episode list.",
      "The observed Nino index now runs to the latest month of sea surface temperature, August 2026. Rainfall products still stop at their own end, June 2026, and each panel says which.",
      "Météo-France forecasts are rescaled with their own hindcast statistics instead of ECMWF's. Its Nino3.4 plume barely moves, but its extreme El Niño probability at five and six months drops sharply, because its own rainfall spread is larger and the rainfall gate for an extreme El Niño is strict.",
      "The CESM2 rainfall composites were rebuilt with the same rule, and a defect that filed every model February under January was found and fixed on the way. The methodology page describes the new classification in full.",
    ]
  },
  {
    date: "2026-08-27",
    tag: "New data",
    title: "Reported disasters and outbreaks now cover all 83 countries",
    items: [
      "The impacts panel on the event replay tab went from ten countries to every country the tab supports: 6,257 recorded floods, droughts, heat waves and outbreaks, of which 72% name a place precise enough to put on a map.",
      "A plainer note now sits under the figure. EM-DAT holds only events that were reported and met its entry threshold, so most floods, droughts and outbreaks are missing from it, and how much is missing differs by country and has changed over the decades. A marker falling inside an El Niño or La Niña window shows only that both were recorded in the same months: it is a timeline, not evidence of cause.",
      "The extreme heat theme is often empty, and it now says why instead of leaving a blank. EM-DAT holds 181 heat waves but in only 31 of these 83 countries, with India, the United States and Japan accounting for a large share. That is a gap in reporting rather than an absence of dangerous heat, and the heat panels on the same page are measured from ERA5 and do not depend on a report being filed."
    ]
  },
  {
    date: "2026-08-26",
    tag: "New data",
    title: "Observations now run through July 2026",
    items: [
      "One more month of CHIRPS rainfall and ERA5 heat, across the world maps, the country charts and the sub-national zoom.",
      "The sea surface temperature record and the global mean temperature used for detrending already held July. Both are monthly, so July is the newest month that can exist, and they were current already."
    ]
  },
  {
    date: "2026-08-26",
    tag: "New data",
    title: "Observations now run through June 2026",
    items: [
      "The maps and charts reached April 2026; they now reach June. Two more months of CHIRPS rainfall and of ERA5 heat, across the world maps, the country charts and the sub-national zoom.",
      "The Teleconnections maps deliberately do not include 2026. Classifying an El Niño or La Niña intensity takes about five months, so the developing event has no settled classification yet and its months cannot join a phase composite without changing what the composite means. They enter once the event resolves.",
      "Two faults were found and fixed on the way. The build skips work whose inputs have not changed, and that check could not read the disk it was checking, so it reported everything up to date and skipped seven of the eleven gridded stores. The site's own audit caught the result before it was published, which is what it is for.",
      "The second was quieter: the maps had moved to June while the charts under them were still at April, in the same panel. That is the failure the coverage module was written to prevent, and nothing compared those two stores to each other. A check now does, and it was proven on the live fault rather than a made-up one."
    ]
  },
  {
    date: "2026-08-26",
    tag: "New feature",
    title: "Event replay now shows what was recorded on the ground during an event",
    items: [
      "The replay page answered what the climate did. It could not answer whether anything happened. A new panel puts the disasters and outbreaks EM-DAT recorded in that country, during that window, on the same month axis as the charts above it: a dot on the month each one began, coloured by what it was, with its duration trailing behind. Reading down the page you now get sea surface temperature, then rainfall against normal, then what was reported.",
      "The method follows Anyamba et al. 2019, which is explicit that this shows timing and presence, never size. Reporting quality varies by country and has improved over time, so drawing markers by death toll would rank countries by how well they report rather than by what happened to them. Every marker is the same size for that reason.",
      "Placement is the part that had to be right. EM-DAT records where an event happened as free text, and matching an admin-1 name inside it put six events in a region their source never named: \"northeastern\" matched Eastern, \"Nigeria\" matched Niger state, \"Galmudug\" matched Mudug. On a map that is indistinguishable from evidence. A name must now match as a whole word, with a short list of real spelling variants. 60% of events name a place we hold a boundary for; the rest appear on the timeline as hollow rings and are never put on a map.",
      "Switching to Extreme heat switches the driver to heat stress, days above UTCI 32 °C against a neutral year, rather than leaving rainfall underneath it. EM-DAT files heat and cold together under one type, so nearly half of those records are cold waves; only heat waves appear under a heat theme now. That leaves two heat waves across ten countries and 46 years, and both are visible in our own indices at the region where they were recorded.",
      "Ten countries to start: Kenya, Somalia, Ethiopia, Sudan, South Sudan, Chad, DR Congo, Nigeria, Venezuela and Honduras. EM-DAT is the first source, not the only one; the panel names its sources from the data, so others can join it without the page changing."
    ]
  },
  {
    date: "2026-08-25",
    tag: "New data",
    title: "Heat and warm-night counts are now bands, not running totals",
    items: [
      "Every heat count used to be cumulative: days at or above 32 °C, at or above 38, at or above 46. That is honest, and it was labelled that way, but it makes the three numbers impossible to read together. A day at UTCI 47 was counted in all three, so the series could not be compared and could not be added up, and the extreme count was hidden inside the other two.",
      "They are now disjoint bands: 32 to 38, 38 to 46, and 46 and above. Each day falls in exactly one. The same applies to WBGT (29-31, 31-32, 32+) and warm nights (20-25, 25-30, 30+). Requested by the humanitarian teams in August 2026.",
      "Nothing published before was wrong, and the totals still agree: checked across 11.7 million grid cells, the three bands sum to the old cumulative count exactly, and the top band is unchanged. What changes is what you can see. A place that recorded 31 days above 32 °C now reads 16 + 15 + 0, which says something the single number could not: it had no extreme days at all.",
      "This affects the Teleconnections maps, the Event replay charts and their maps. Observations reach April 2026."
    ]
  },
  {
    date: "2026-08-14",
    tag: "Fix",
    title: "Event replay now opens on a blank page, and any chart can be enlarged",
    items: [
      "The replay page used to open on the developing El Niño. That looked like the most useful default and was the opposite: the monthly maps are built from complete years of observations and currently end in December 2025, while the developing event's window runs from January 2026. The two did not overlap by a single month, so the maps were blank at every position of the month slider and the only thing that changed as you dragged was the year label. Reported from the field, and correctly.",
      "The page now opens with no event chosen and asks you to pick one. Every event you can pick has maps behind it. Nothing else about the page changed.",
      "\"Same type and intensity only\" is now disabled while the developing event is selected, and says why. Classifying an intensity takes five months, so a developing event does not have one yet and the option quietly drew the same lines as \"Other events of the same type\". For past events the two are unchanged and do differ: 1997-98 compares against eleven other El Niños, or against 1982-83 alone.",
      "The charts now carry real dates along the bottom, 1997 and 1998 rather than \"year 0\" and \"year 1\". The relative labelling was there because the grey comparison lines come from different decades and share one axis, which is true but answered a question nobody was asking: you follow the coloured line, and it happened in known years. The dates are that event's, and the note under each chart says so.",
      "Any of the eight charts can now be enlarged: hover a panel and click Enlarge, or press Escape to close. The large copy is drawn from the same data as the small one, including a selected sub-national region and the chosen heat threshold, so the two cannot disagree.",
      "A check now runs before every deploy that resolves whichever event the page would open on against the months it can actually draw, and fails if there is no overlap. The two halves of this bug were each internally consistent, which is why nothing caught it before."
    ]
  },
  {
    date: "2026-08-14",
    tag: "Forecast update",
    title: "August forecast: the extreme El Niño is here, not just ahead",
    items: [
      "ECMWF SEAS5 and Météo-France System 9 are updated to the August 2026 start, with refreshed sea surface temperature maps for all six lead months.",
      "The headline has changed in kind, not just in degree. July put extreme El Niño at 69% by December, a forecast about the future. August puts SEAS5 at 74% extreme for August itself, peaking at 80% in September. Read alongside the observed index reaching +2.17 standard deviations in June, this is an event that has arrived rather than one that is coming.",
      "The two centres agree on what and disagree on when, and the gap is wider than usual, so it is worth stating rather than smoothing over. SEAS5 peaks early, 80% extreme in September, easing to 24% by January 2027. Météo-France does close to the opposite: nothing extreme in August, then 98 to 100% from October and staying there through January. Both say extreme El Niño; they differ on whether it peaks this autumn or persists into next year. Where the dashed forecast lines on the Event replay page spread apart, that gap is the honest uncertainty.",
      "For planning purposes the useful reading is the overlap rather than either line alone: both centres put the October to December window in the strong-to-extreme range, and that is the part they agree on."
    ]
  },
  {
    date: "2026-08-13",
    tag: "New feature",
    title: "Event replay goes sub-national: click a province, get its own history",
    items: [
      "The replay maps now carry admin-1 boundaries, and clicking one puts that province into every chart below it. All six panels switch together, in the same units and against the same normal-year reference as the country view, so nothing changes meaning under you. Click the province again, or use the button, to go back to the whole country.",
      "Underneath the maps there is now a table of every region for the month on screen, one column per event, sorted worst first. It answers the question a map cannot: not where the rain fell, but how much. In January 1997 Nord-Kivu ran 51 mm above a normal January while Bas-Congo ran 27 mm below, in the same country in the same month.",
      "Each figure carries a ± that is the spread of the 0.25° cells inside that region, which is a different question from the average and sometimes contradicts it. Katanga reads +18 ± 25 mm: the spread is larger than the mean, so part of the province went the other way and calling it a wet province would be wrong. Bandundu in January 2023 reads +2 ± 39 mm, which is not a province where nothing happened, it is a province split down the middle.",
      "Both sources, at full resolution: four rainfall and drought indices from CHIRPS and seven heat and warm-night indices from ERA5, for 82 countries and 1,737 regions, every month from 1981 to 2025, computed on the 0.25° grid rather than the 1° one the world map uses.",
      "The boundaries are Natural Earth, which for a few countries are the older administrative divisions: DR Congo appears as its eleven pre-2015 provinces, and Kenya as its former provinces rather than its 47 counties. A handful of very small units are left out entirely, Nairobi among them, because they are smaller than three grid cells and an average over one or two pixels is noise rather than a measurement. Where a finer or more current split is needed for operational work, tell us the country and we will move it to the OCHA humanitarian boundaries."
    ]
  },
  {
    date: "2026-08-13",
    tag: "Fix",
    title: "Three things that were quietly wrong on the replay page",
    items: [
      "Switching country could leave the previous country's maps on screen under the new country's name. The panels load asynchronously, so a slow request finished after a fast one and painted over it; on a good connection the wrong map was visible for a full second, and much longer on a poor one. Only the newest request can draw now, and the panels say which country they are loading instead of showing the last one.",
      "The month readout printed the full date and value inside every chart, covering the first months of the series in all six panels at once. It now shows the value alone, above the plot rather than on top of it, and the hover tooltip is about half its former width.",
      "The printed PDF silently dropped the new regional table for anyone who had not expanded it on screen, and would have cut the table off at whatever fitted the scroll box. Both fixed: the sheet always carries the full table."
    ]
  },
  {
    date: "2026-08-13",
    tag: "New data",
    title: "Every observation refreshed, and the whole site rebuilt on it",
    items: [
      "The observational records behind the site have been refreshed and every product downstream of them rebuilt: the ENSO index, the event catalogue, the seasonal composites for all four seasons, the country series, the monthly fields and every map tile. Nothing on the site is a mixture of vintages any more.",
      "The refresh moved the event catalogue itself. Classifying an El Niño or a La Niña means removing the long-term warming trend first, and refreshing the temperature record changes that trend a little, which is enough to move individual months between classes. Since every anomaly here is measured against neutral years, changing which months count as neutral shifts numbers across the whole site. The shifts are small, but they are real, and they are the reason everything was rebuilt in one pass rather than patched.",
      "The observed index now runs to June 2026 and reads +2.17 standard deviations, up from +1.51 in May and +0.78 in April. That is a fast warming by any standard.",
      "It is worth being exact about what that does and does not mean, because two parts of the site describe it in two different ways and both are correct. The sea surface is already at strong El Niño amplitude, which is what the forecast headline on the front page reflects. What has not happened yet is classification: an event has to persist for five months before the catalogue records it as one, and this warming is three months old, so the catalogued period is still neutral. That is why the replay page calls it an El Niño developing rather than naming it, and why it does not yet appear among the historical events you can compare against."
    ]
  },
  {
    date: "2026-08-13",
    tag: "Fix",
    title: "The replay maps no longer answer a different question when you run past the record",
    items: [
      "An event's replay window is padded to whole calendar years, so it runs to the end of the year the event finished in, while the observations stop at the last complete year. Stepping the month slider into that gap used to leave the world map showing the average of the entire event, under a label naming a single month. That is precisely the confusion the month slider was added to remove.",
      "Those months now say so plainly instead. This is most visible on current conditions, where the window is 2026 to 2027 and the mapped record does not reach it yet: the comparison panel beside it still shows the event you are comparing against, which is the useful half of that view."
    ]
  },
  {
    date: "2026-08-13",
    tag: "New feature",
    title: "Event replay, rebuilt: eleven indices, month by month, side by side",
    items: [
      "The maps now move with time. A month slider steps the world map and both country panels together through an event, so you watch a season develop instead of reading one average for the whole thing. That distinction is usually the point: two seasons often differ less in how much rain fell than in when it fell.",
      "The chosen country is drawn twice, side by side, on one shared colour scale: your event on the left, any other event of the same kind on the right. Pick any month and compare November 1997 against November 2023 directly.",
      "Eleven indices, the same set as the Teleconnections maps: rainfall, the heaviest 10-day rainfall, the longest dry spell, dry days, maximum temperature, and heat stress and warm nights at each of their three health thresholds. Every one has a map and a time series underneath it, two to a row.",
      "Anomalies across the whole site now mean one thing: the departure from a neutral year. The replay tab had been using the 1991-2020 normal, which contains the 1997-98 and 2015-16 El Niños and the 1998-2001 and 2020-23 La Niñas, so an event measured against it was partly measured against itself.",
      "Point at any map to read the latitude, longitude and value under the cursor, and at any grey comparison line to see which event it is. The charts mark the month the maps are showing, with its date and value.",
      "Three corrections worth naming. The maps carried real values over the ocean, because ERA5 reports a temperature over the sea and a dry-day count turns missing rainfall into a legitimate-looking zero; everything is now masked to land. Several colour scales were wrong by up to forty times, which is why the dry-day and heat-stress maps looked blank while the rainfall map saturated; every scale is now measured from its own data. And the live forecast shows both centres, ECMWF SEAS5 and Météo-France System 9, in the same colours the Forecast tab uses.",
      "One limit stated plainly: the maps are drawn at 1°, while the country time series use the full 0.25° of the source data. On a world map a 0.25° cell is half a pixel, so nothing is lost there; on the country zoom it would be a real improvement, and that version is built and waiting on somewhere large enough to host it."
    ]
  },
  {
    date: "2026-08-11",
    tag: "New feature",
    title: "Replay a past El Niño, and new all-events map layers",
    items: [
      "New Event replay page, under Teleconnections. Pick a past El Niño or La Niña and a country, and follow it month by month instead of averaged into a season: sea surface temperature, rainfall, dry days, days of strong heat stress and warm nights, from January of the year it began to December of the year it ended. Every other observed event of the same type is drawn faintly behind, lined up on January of its own first year, so you can see at a glance whether the one you picked was doing something unusual. Countries are chosen by clicking a map.",
      "The Teleconnections map gains an All El Niño events and an All La Niña events option, which average over every event of that sign whatever its intensity, for rainfall, drought and heat, from both the observations and the model. These are now the default, because splitting an already short observed record into intensity classes leaves as few as one event in a class.",
      "Robustness dots on the observed layers now appear only on those pooled all-events layers. On a single intensity class the observed record holds between one and seven events, and for strong La Niña it is a single event in every season, where agreement is 100 percent by definition so no dot could ever be drawn and the map would read as completely reliable on the strength of one event. Those layers now say plainly that there are too few events to test, instead of staying silent. The model layers, with hundreds of events per class, keep their dots throughout.",
      "On the replay page, an event that is still running also carries the live ECMWF forecast: all 51 members of the sea surface temperature plume, dashed so it cannot be mistaken for something that has already happened. It appears only where the forecast actually overlaps the window, so a finished event shows none. The rainfall and heat panels deliberately stop at the observed record, because there is no calibrated forecast of country rainfall or heat behind this site and extrapolating one from the sea surface temperature forecast would be a much larger claim than that forecast supports.",
      "The maps also load faster. Every tile used to carry its own copy of the same list of land grid cells; that list is now stored once and shared, which removed about 380 MB of duplication without changing a single value on any map.",
      "One correction to the heat layers: the underlying UTCI and WBGT archive turned out to be missing whole months in ten years, which was quietly pulling some seasonal averages down, including for the neutral baseline that every anomaly is measured against. Affected seasons are excluded for now rather than shown wrong, and the missing months are being rebuilt from source."
    ]
  },
  {
    date: "2026-08-11",
    tag: "New data",
    title: "Health heat thresholds are now map layers, and heat maps finally show robustness",
    items: [
      "The nine fixed-temperature heat indicators are now selectable on the Teleconnections map, for all four seasons, from both the observations and the CESM2 model ensemble, as an absolute count and as an anomaly against neutral. Days of at least strong, very strong and extreme heat stress on the UTCI scale; days above the three WBGT thresholds; and tropical, equatorial and torrid nights.",
      "The heat layers now draw robustness dots. They never did before, and that was a defect rather than a design choice: the agreement between past events was only ever computed for the two rainfall layers, so every heat map was published without it and drew no dots at all, which reads as though every pixel were robust. Agreement is now computed and shown for every heat layer on both sources.",
      "Two of the layers behave differently on purpose. Extreme heat stress (UTCI at or above 46 °C) and torrid nights (at or above 30 °C) are reached on only one to three percent of land, and in those places the count is already close to the seasonal maximum, so El Niño and La Niña barely move it. Their anomaly maps therefore use a much narrower colour range, so that the small real signal is visible instead of being flattened into an apparently blank map.",
      "A reminder carried on the Methodology page: fixed thresholds read the actual temperature, so unlike the percentile-based layers they inherit any model bias directly. Read the model layers as the change El Niño brings, and the observations for the absolute counts."
    ]
  },
  {
    date: "2026-08-11",
    tag: "New feature",
    title: "Heat thresholds that carry a direct health meaning",
    items: [
      "The Methodology page now documents a set of fixed-temperature heat indicators, added at the request of the humanitarian teams so that a number can be read as days of at least strong heat stress rather than days above the local 90th percentile. They are: UTCI at or above 32, 38 and 46 °C (strong, very strong and extreme heat stress on the standard scale); WBGT at or above 29, 31 and 32 °C, approximately the US National Weather Service category edges; and nights whose minimum stays at or above 20, 25 and 30 °C (tropical, equatorial and torrid nights). The map layers themselves follow shortly; the definitions and sources are published first.",
      "These are reported from the observations only, and the Methodology page explains why. A percentile threshold is defined from the data's own distribution, so a uniform warm or cold bias cancels out. A fixed threshold reads the actual value, so a bias lands directly in the day count: measured on ERA5, a 1 °C warm bias adds around 6 days per season over the Horn of Africa and 10 over Southeast Asia, which is as large as the El Niño signal itself. The percentile-based layers remain the ones to use with the model ensemble.",
      "A note has also been added on the WBGT formula used here, which relies on temperature and humidity alone and assumes light winds and fairly sunny conditions. That approximation is fine for a seasonal average but less so for counting threshold crossings, so UTCI is the more reliable of the two for this purpose."
    ]
  },
  {
    date: "2026-08-11",
    tag: "Fix",
    title: "Rainfall and heat composites rebuilt after a season-window bug",
    items: [
      "A question from the humanitarian teams about the drought layer uncovered a bug in how each El Niño or La Niña event was cut down to a single season. For seasons that do not cross the new year (spring, summer, autumn) the code kept every matching month in the event, so a neutral period lasting several years contributed several summers while an event contributed one. Metrics that grow with the length of the window, such as the longest dry spell and the heaviest 10-day rainfall, were inflated for the neutral baseline, which pushed every anomaly in the same direction regardless of whether it was an El Niño or a La Niña. Winter was never affected.",
      "All affected layers have been recomputed: observed rainfall and drought, observed heat, and the CESM2 model equivalents. The heat layers were also carrying a separate counting error that inflated heatwave days for longer events. Heatwave days now correctly show El Niño hotter and La Niña cooler, which the previous version had the wrong way round in summer.",
      "The methodology page has been corrected too: it implied the composited fields were detrended for global warming, when that correction is applied to the El Niño indices used for classification, not to the maps themselves."
    ]
  },
  {
    date: "2026-08-07",
    tag: "Fix",
    title: "Robustness dots on the drought layer",
    items: [
      "The observed drought layer offered a robustness toggle but never drew any dots, which read as though every pixel was robust. The real reason is sample size: with only two or three observed El Niño events the agreement between events can only take a few values (100%, 67%, 50%) and never falls below the 60% threshold that triggers a dot. The map now says this directly instead of staying silent, and points to the CESM2 ensemble, where hundreds of events make the robustness test meaningful."
    ]
  },
  {
    date: "2026-07-31",
    tag: "New data",
    title: "Heat indicators from the climate model ensemble",
    items: [
      "Heat is now available from the CESM2 large ensemble (50 model runs over 1850 to 2014), not only from observations: maximum temperature, daytime, nighttime and compound heatwave days, WBGT and UTCI. The observed record contains only a handful of strong El Niño events, so the ensemble fills in where observations alone are too thin to show a clear signal.",
      "Absolute temperature maps now use a blue to red scale centred at 0 °C, so cold seasons show their real values instead of being flattened to a single colour."
    ]
  },
  {
    date: "2026-07-30",
    tag: "New data",
    title: "Nighttime and compound heat in the observations",
    items: [
      "Added observed maximum temperature (Tmax), nighttime heatwave days, and compound heatwave days (hot by day and by night at once), following the daytime, nighttime and compound framework of Zhang et al. (2025)."
    ]
  },
  {
    date: "2026-07-30",
    tag: "Fix",
    title: "Country labels, and the missing contexts",
    items: [
      "Fixed the country drill-down labels. Some countries were being matched to a neighbour, so for example Mali was labelled as Nigeria.",
      "Added South Sudan, Uganda, Rwanda, Burundi, DR Congo, Central African Republic, Niger, Mali, Chad, Burkina Faso, Malawi, Afghanistan and Syria to the country drill-down."
    ]
  },
  {
    date: "2026-07-21",
    tag: "Fix",
    title: "Map colours",
    items: [
      "Fixed inverted colours on the absolute dry and heat layers, so drier and hotter now read as darker.",
      "Fixed colour bars smearing in long bands across the globe when the map was rotated."
    ]
  },
  {
    date: "2026-07-14",
    tag: "Forecast update",
    title: "July 2026 forecast",
    items: [
      "ECMWF SEAS5 and Météo-France updated to the July 2026 start, with refreshed sea surface temperature maps.",
      "Fixed a Météo-France skill bug where some ECMWF hindcast files were being counted in its verification."
    ]
  },
  {
    date: "2026-07-08",
    tag: "New feature",
    title: "Walkthrough video",
    items: [
      "Added a four minute captioned walkthrough video to the Guide.",
      "Clarified the difference between forecast models and climate models, and corrected the dataset wording (ERA5 is a reanalysis, not a direct observation)."
    ]
  },
  {
    date: "2026-06-30",
    tag: "New feature",
    title: "The Guide",
    items: [
      "New Guide tab: a plain-language walkthrough built around a worked example (a hospital in Kenya), a map-reading legend, and a glossary that explains CESM2, CHIRPS, ERA5, Rx10day, CDD and WBGT in plain words.",
      "Plain-language labels across the Teleconnections and Skill pages."
    ]
  },
  {
    date: "2026-06-24",
    tag: "Fix",
    title: "Skill verification",
    items: [
      "Fixed a year-rollover bug in the skill calculation. Forecasts valid from December into January were being compared against the wrong year's observations, which had produced a spurious negative band in the skill heatmaps."
    ]
  }
];

(function () {
  var MONTHS = ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"];

  function prettyDate(iso) {
    var p = String(iso).split("-");
    if (p.length !== 3) return iso;
    return parseInt(p[2], 10) + " " + MONTHS[parseInt(p[1], 10) - 1] + " " + p[0];
  }

  function tagClass(tag) {
    return "upd-tag upd-tag-" + String(tag).toLowerCase().replace(/[^a-z]+/g, "-");
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  var list = window.ENSOSCOPE_UPDATES || [];

  // ── Full list (updates.html) ───────────────────────────────────────────────
  var host = document.getElementById("updates-list");
  if (host && list.length) {
    host.innerHTML = list.map(function (u) {
      return '<article class="upd">' +
        '<div class="upd-meta"><time datetime="' + esc(u.date) + '">' + prettyDate(u.date) + "</time>" +
          '<span class="' + tagClass(u.tag) + '">' + esc(u.tag) + "</span></div>" +
        '<div class="upd-body"><h3>' + esc(u.title) + "</h3><ul>" +
          u.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") +
        "</ul></div></article>";
    }).join("");
  }

  // ── Landing-page teaser: the most recent entry only ────────────────────────
  var teaser = document.getElementById("whats-new-teaser");
  if (teaser && list.length) {
    var u = list[0];
    // Mirrors the "New here?" callout: icon + one flowing sentence with the
    // link inline, so the two bands read as siblings rather than two designs.
    teaser.innerHTML =
      '<p class="sec-k">Updates</p>' +
      '<div class="intro-news">' +
        '<svg class="in-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1565C0" ' +
          'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>' +
          '<path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' +
        '<p><strong class="in-lead">What\'s new</strong> ' +
          '<span class="in-date">' + prettyDate(u.date) + "</span>: " +
          esc(u.title) + ". " +
          '<a href="updates.html">All updates &rarr;</a></p>' +
      "</div>";
    teaser.style.display = "";
  }
})();
