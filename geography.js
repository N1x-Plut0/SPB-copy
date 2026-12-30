// Reference points in WGS84. A station is located at a surface entrance,
// which can be several blocks away from the centre of its platform.
// Russian station names are also the stable IDs in older saves.
const stationSites={
 'Петроградская':[59.96639,30.31150], 'Горьковская':[59.95619,30.31866],
 'Спортивная':[59.95208,30.29061], 'Чкаловская':[59.96098,30.29202],
 'Садовая':[59.92683,30.31717], 'Сенная площадь':[59.92706,30.32035],
 'Достоевская':[59.92832,30.34627], 'Лиговский проспект':[59.92100,30.35461],
 'Площадь Александра Невского':[59.92435,30.38595], 'Площадь Восстания':[59.93156,30.36057],
 'Гостиный двор':[59.93419,30.33264], 'Невский проспект':[59.93517,30.32845],
 'Обводный канал':[59.91458,30.34939], 'Спасская':[59.92674,30.31955],
 'Адмиралтейская':[59.93589,30.31489], 'Технологический институт':[59.91623,30.31842],
 'Площадь Ленина':[59.95573,30.35653], 'Звенигородская':[59.92239,30.33561],
 'Пушкинская':[59.92042,30.32964], 'Василеостровская':[59.94258,30.27809],
 'Чернышевская':[59.94454,30.35969], 'Маяковская':[59.93163,30.35479],
 'Владимирская':[59.92754,30.34796], 'Горный институт':[59.93156,30.26301]
};
// Real addresses. Prefer a facade facing the street that serves this door.
const streetSites={
 marel:[59.93190,30.35620,0,1], singer:[59.93588,30.32586,0,1],
 library:[59.93344,30.31087], editions:[59.93437,30.34773,1,0],
 pysh:[59.93750,30.32250,-1,0]
};
// Fictional shops follow the street or embankment named in the story.
const shopSites={
 books:[102,110],flowers:[106,114],bulka:[44,82.69],cafe:[144.97,118.19],chai:[91.94,12.74],
 flat:[102,106],exchange:[145,76],cinema:[72,128]
};
// The map points to the buildings. The walk ends outside the north portico and the palace gates.
const museumSites={isaak:[59.93428,30.30615],hermitage:[59.93986,30.31458]};
function sitePin(id,project){
 const coords=streetSites[id]||museumSites[id];
 return coords?project(coords[0],coords[1]):null;
}
function streetAnchor(id,project,fallback){
 const ref=streetSites[id];
 return ref?project(ref[0],ref[1]):shopSites[id]||fallback;
}
