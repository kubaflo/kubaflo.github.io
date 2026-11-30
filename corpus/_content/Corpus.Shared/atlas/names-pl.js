// Polish and Latin names for the BodyParts3D structures (whose source names are English, FMA).
// name(english) -> { pl, la, side } ; unknown names fall back to the English name with pl = null.
// g = Polish grammatical gender of the head noun: m, f, n, p (plural). lg = Latin gender: m, f, n.

const ORD_ROMAN = { first: 'I', second: 'II', third: 'III', fourth: 'IV', fifth: 'V', sixth: 'VI', seventh: 'VII', eighth: 'VIII', ninth: 'IX', tenth: 'X', eleventh: 'XI', twelfth: 'XII' };
const SIDE_PL = { left: { m: 'lewy', f: 'lewa', n: 'lewe', p: 'lewe' }, right: { m: 'prawy', f: 'prawa', n: 'prawe', p: 'prawe' } };
const SIDE_LA = { left: { m: 'sinister', f: 'sinistra', n: 'sinistrum', pm: 'sinistri', pf: 'sinistrae', pn: 'sinistra' }, right: { m: 'dexter', f: 'dextra', n: 'dextrum', pm: 'dextri', pf: 'dextrae', pn: 'dextra' } };

// Whole structures. Muscles carry genitive forms for "head/part of ..." names.
const D = {
  // --- bones ---
  'atlas': ['Kręg szczytowy (atlas)', 'm', 'Atlas', 'm'],
  'axis': ['Kręg obrotowy', 'm', 'Axis', 'm'],
  'sacrum': ['Kość krzyżowa', 'f', 'Os sacrum', 'n'],
  'coccyx': ['Kość guziczna', 'f', 'Os coccygis', 'n'],
  'femur': ['Kość udowa', 'f', 'Femur', 'n'],
  'tibia': ['Piszczel', 'f', 'Tibia', 'f'],
  'fibula': ['Strzałka', 'f', 'Fibula', 'f'],
  'patella': ['Rzepka', 'f', 'Patella', 'f'],
  'humerus': ['Kość ramienna', 'f', 'Humerus', 'm'],
  'radius': ['Kość promieniowa', 'f', 'Radius', 'm'],
  'ulna': ['Kość łokciowa', 'f', 'Ulna', 'f'],
  'clavicle': ['Obojczyk', 'm', 'Clavicula', 'f'],
  'scapula': ['Łopatka', 'f', 'Scapula', 'f'],
  'hip bone': ['Kość miedniczna', 'f', 'Os coxae', 'n'],
  'mandible': ['Żuchwa', 'f', 'Mandibula', 'f'],
  'maxilla': ['Szczęka', 'f', 'Maxilla', 'f'],
  'frontal bone': ['Kość czołowa', 'f', 'Os frontale', 'n'],
  'parietal bone': ['Kość ciemieniowa', 'f', 'Os parietale', 'n'],
  'temporal bone': ['Kość skroniowa', 'f', 'Os temporale', 'n'],
  'occipital bone': ['Kość potyliczna', 'f', 'Os occipitale', 'n'],
  'sphenoid bone': ['Kość klinowa', 'f', 'Os sphenoidale', 'n'],
  'ethmoid': ['Kość sitowa', 'f', 'Os ethmoidale', 'n'],
  'vomer': ['Lemiesz', 'm', 'Vomer', 'm'],
  'nasal bone': ['Kość nosowa', 'f', 'Os nasale', 'n'],
  'lacrimal bone': ['Kość łzowa', 'f', 'Os lacrimale', 'n'],
  'palatine bone': ['Kość podniebienna', 'f', 'Os palatinum', 'n'],
  'zygomatic bone': ['Kość jarzmowa', 'f', 'Os zygomaticum', 'n'],
  'inferior nasal concha': ['Małżowina nosowa dolna', 'f', 'Concha nasalis inferior', 'f'],
  'hyoid bone': ['Kość gnykowa', 'f', 'Os hyoideum', 'n'],
  'body of sternum': ['Trzon mostka', 'm', 'Corpus sterni', 'n'],
  'manubrium': ['Rękojeść mostka', 'f', 'Manubrium sterni', 'n'],
  'xiphoid process': ['Wyrostek mieczykowaty', 'm', 'Processus xiphoideus', 'm'],
  'calcaneus': ['Kość piętowa', 'f', 'Calcaneus', 'm'],
  'talus': ['Kość skokowa', 'f', 'Talus', 'm'],
  'navicular bone of foot': ['Kość łódkowata stopy', 'f', 'Os naviculare', 'n'],
  'cuboid bone': ['Kość sześcienna', 'f', 'Os cuboideum', 'n'],
  'medial cuneiform bone': ['Kość klinowata przyśrodkowa', 'f', 'Os cuneiforme mediale', 'n'],
  'intermediate cuneiform bone': ['Kość klinowata pośrednia', 'f', 'Os cuneiforme intermedium', 'n'],
  'lateral cuneiform bone': ['Kość klinowata boczna', 'f', 'Os cuneiforme laterale', 'n'],
  'scaphoid': ['Kość łódeczkowata', 'f', 'Os scaphoideum', 'n'],
  'lunate': ['Kość księżycowata', 'f', 'Os lunatum', 'n'],
  'triquetral': ['Kość trójgraniasta', 'f', 'Os triquetrum', 'n'],
  'pisiform': ['Kość grochowata', 'f', 'Os pisiforme', 'n'],
  'trapezium': ['Kość czworoboczna większa', 'f', 'Os trapezium', 'n'],
  'trapezoid': ['Kość czworoboczna mniejsza', 'f', 'Os trapezoideum', 'n'],
  'capitate': ['Kość główkowata', 'f', 'Os capitatum', 'n'],
  'hamate': ['Kość haczykowata', 'f', 'Os hamatum', 'n'],
  'sesamoid bone of foot': ['Trzeszczka stopy', 'f', 'Os sesamoideum pedis', 'n'],
  'intervertebral disk': ['Krążek międzykręgowy', 'm', 'Discus intervertebralis', 'm'],
  'thyroid cartilage': ['Chrząstka tarczowata', 'f', 'Cartilago thyroidea', 'f'],
  'cricoid cartilage': ['Chrząstka pierścieniowata', 'f', 'Cartilago cricoidea', 'f'],
  'arytenoid cartilage': ['Chrząstka nalewkowata', 'f', 'Cartilago arytenoidea', 'f'],
  'corniculate cartilage': ['Chrząstka różkowata', 'f', 'Cartilago corniculata', 'f'],
  'cuneiform cartilage': ['Chrząstka klinowata', 'f', 'Cartilago cuneiformis', 'f'],
  'septal nasal cartilage': ['Chrząstka przegrody nosa', 'f', 'Cartilago septi nasi', 'f'],
  'lateral nasal cartilage': ['Chrząstka boczna nosa', 'f', 'Cartilago nasi lateralis', 'f'],
  'major alar cartilage': ['Chrząstka skrzydłowa większa', 'f', 'Cartilago alaris major', 'f'],
  'long plantar ligament': ['Więzadło podeszwowe długie', 'n', 'Ligamentum plantare longum', 'n'],
  'vocal ligament': ['Więzadło głosowe', 'n', 'Ligamentum vocale', 'n'],
  'stylohyoid ligament': ['Więzadło rylcowo-gnykowe', 'n', 'Ligamentum stylohyoideum', 'n'],

  // --- muscles: [pl, g, la, lg, plGen, laGen] ---
  'deltoid': ['Mięsień naramienny', 'm', 'Musculus deltoideus', 'm', 'mięśnia naramiennego', 'musculi deltoidei'],
  'pectoralis major': ['Mięsień piersiowy większy', 'm', 'Musculus pectoralis major', 'm', 'mięśnia piersiowego większego', 'musculi pectoralis majoris'],
  'pectoralis minor': ['Mięsień piersiowy mniejszy', 'm', 'Musculus pectoralis minor', 'm'],
  'biceps brachii': ['Mięsień dwugłowy ramienia', 'm', 'Musculus biceps brachii', 'm', 'mięśnia dwugłowego ramienia', 'musculi bicipitis brachii'],
  'triceps brachii': ['Mięsień trójgłowy ramienia', 'm', 'Musculus triceps brachii', 'm', 'mięśnia trójgłowego ramienia', 'musculi tricipitis brachii'],
  'biceps femoris': ['Mięsień dwugłowy uda', 'm', 'Musculus biceps femoris', 'm', 'mięśnia dwugłowego uda', 'musculi bicipitis femoris'],
  'gastrocnemius': ['Mięsień brzuchaty łydki', 'm', 'Musculus gastrocnemius', 'm', 'mięśnia brzuchatego łydki', 'musculi gastrocnemii'],
  'trapezius': ['Mięsień czworoboczny', 'm', 'Musculus trapezius', 'm', 'mięśnia czworobocznego', 'musculi trapezii'],
  'flexor carpi ulnaris': ['Mięsień zginacz łokciowy nadgarstka', 'm', 'Musculus flexor carpi ulnaris', 'm', 'zginacza łokciowego nadgarstka', 'musculi flexoris carpi ulnaris'],
  'pronator teres': ['Mięsień nawrotny obły', 'm', 'Musculus pronator teres', 'm', 'mięśnia nawrotnego obłego', 'musculi pronatoris teretis'],
  'flexor hallucis brevis': ['Mięsień zginacz krótki palucha', 'm', 'Musculus flexor hallucis brevis', 'm', 'zginacza krótkiego palucha', 'musculi flexoris hallucis brevis'],
  'adductor hallucis': ['Mięsień przywodziciel palucha', 'm', 'Musculus adductor hallucis', 'm', 'przywodziciela palucha', 'musculi adductoris hallucis'],
  'adductor pollicis': ['Mięsień przywodziciel kciuka', 'm', 'Musculus adductor pollicis', 'm', 'przywodziciela kciuka', 'musculi adductoris pollicis'],
  'flexor pollicis brevis': ['Mięsień zginacz krótki kciuka', 'm', 'Musculus flexor pollicis brevis', 'm', 'zginacza krótkiego kciuka', 'musculi flexoris pollicis brevis'],
  'longus colli': ['Mięsień długi szyi', 'm', 'Musculus longus colli', 'm', 'mięśnia długiego szyi', 'musculi longi colli'],
  'cricothyroid': ['Mięsień pierścienno-tarczowy', 'm', 'Musculus cricothyroideus', 'm', 'mięśnia pierścienno-tarczowego', 'musculi cricothyroidei'],
  'diaphragm': ['Przepona', 'f', 'Diaphragma', 'n'],
  'rectus femoris': ['Mięsień prosty uda', 'm', 'Musculus rectus femoris', 'm'],
  'vastus lateralis': ['Mięsień obszerny boczny', 'm', 'Musculus vastus lateralis', 'm'],
  'vastus medialis': ['Mięsień obszerny przyśrodkowy', 'm', 'Musculus vastus medialis', 'm'],
  'vastus intermedius': ['Mięsień obszerny pośredni', 'm', 'Musculus vastus intermedius', 'm'],
  'sartorius': ['Mięsień krawiecki', 'm', 'Musculus sartorius', 'm'],
  'gracilis': ['Mięsień smukły', 'm', 'Musculus gracilis', 'm'],
  'pectineus': ['Mięsień grzebieniowy', 'm', 'Musculus pectineus', 'm'],
  'adductor longus': ['Mięsień przywodziciel długi', 'm', 'Musculus adductor longus', 'm'],
  'adductor brevis': ['Mięsień przywodziciel krótki', 'm', 'Musculus adductor brevis', 'm'],
  'adductor magnus': ['Mięsień przywodziciel wielki', 'm', 'Musculus adductor magnus', 'm'],
  'adductor minimus': ['Mięsień przywodziciel najmniejszy', 'm', 'Musculus adductor minimus', 'm'],
  'semitendinosus': ['Mięsień półścięgnisty', 'm', 'Musculus semitendinosus', 'm'],
  'semimembranosus': ['Mięsień półbłoniasty', 'm', 'Musculus semimembranosus', 'm'],
  'gluteus maximus': ['Mięsień pośladkowy wielki', 'm', 'Musculus gluteus maximus', 'm'],
  'gluteus medius': ['Mięsień pośladkowy średni', 'm', 'Musculus gluteus medius', 'm'],
  'gluteus minimus': ['Mięsień pośladkowy mały', 'm', 'Musculus gluteus minimus', 'm'],
  'tensor fasciae latae': ['Mięsień napinacz powięzi szerokiej', 'm', 'Musculus tensor fasciae latae', 'm'],
  'iliacus': ['Mięsień biodrowy', 'm', 'Musculus iliacus', 'm'],
  'psoas major': ['Mięsień lędźwiowy większy', 'm', 'Musculus psoas major', 'm'],
  'piriformis': ['Mięsień gruszkowaty', 'm', 'Musculus piriformis', 'm'],
  'gemellus superior': ['Mięsień bliźniaczy górny', 'm', 'Musculus gemellus superior', 'm'],
  'gemellus inferior': ['Mięsień bliźniaczy dolny', 'm', 'Musculus gemellus inferior', 'm'],
  'obturator internus': ['Mięsień zasłaniacz wewnętrzny', 'm', 'Musculus obturatorius internus', 'm'],
  'obturator externus': ['Mięsień zasłaniacz zewnętrzny', 'm', 'Musculus obturatorius externus', 'm'],
  'quadratus femoris': ['Mięsień czworoboczny uda', 'm', 'Musculus quadratus femoris', 'm'],
  'soleus': ['Mięsień płaszczkowaty', 'm', 'Musculus soleus', 'm'],
  'plantaris': ['Mięsień podeszwowy', 'm', 'Musculus plantaris', 'm'],
  'popliteus': ['Mięsień podkolanowy', 'm', 'Musculus popliteus', 'm'],
  'tibialis anterior': ['Mięsień piszczelowy przedni', 'm', 'Musculus tibialis anterior', 'm'],
  'tibialis posterior': ['Mięsień piszczelowy tylny', 'm', 'Musculus tibialis posterior', 'm'],
  'fibularis longus': ['Mięsień strzałkowy długi', 'm', 'Musculus fibularis longus', 'm'],
  'fibularis brevis': ['Mięsień strzałkowy krótki', 'm', 'Musculus fibularis brevis', 'm'],
  'fibularis tertius': ['Mięsień strzałkowy trzeci', 'm', 'Musculus fibularis tertius', 'm'],
  'extensor digitorum longus': ['Mięsień prostownik długi palców', 'm', 'Musculus extensor digitorum longus', 'm'],
  'extensor hallucis longus': ['Mięsień prostownik długi palucha', 'm', 'Musculus extensor hallucis longus', 'm'],
  'extensor hallucis brevis': ['Mięsień prostownik krótki palucha', 'm', 'Musculus extensor hallucis brevis', 'm'],
  'flexor digitorum longus': ['Mięsień zginacz długi palców', 'm', 'Musculus flexor digitorum longus', 'm'],
  'flexor hallucis longus': ['Mięsień zginacz długi palucha', 'm', 'Musculus flexor hallucis longus', 'm'],
  'flexor digitorum brevis': ['Mięsień zginacz krótki palców', 'm', 'Musculus flexor digitorum brevis', 'm'],
  'flexor accessorius': ['Mięsień czworoboczny podeszwy', 'm', 'Musculus quadratus plantae', 'm'],
  'abductor hallucis': ['Mięsień odwodziciel palucha', 'm', 'Musculus abductor hallucis', 'm'],
  'abductor digiti minimi of foot': ['Mięsień odwodziciel palca małego stopy', 'm', 'Musculus abductor digiti minimi pedis', 'm'],
  'abductor digiti minimi of hand': ['Mięsień odwodziciel palca małego ręki', 'm', 'Musculus abductor digiti minimi manus', 'm'],
  'flexor digiti minimi brevis of foot': ['Mięsień zginacz krótki palca małego stopy', 'm', 'Musculus flexor digiti minimi brevis pedis', 'm'],
  'flexor digiti minimi brevis of hand': ['Mięsień zginacz krótki palca małego ręki', 'm', 'Musculus flexor digiti minimi brevis manus', 'm'],
  'opponens digiti minimi of foot': ['Mięsień przeciwstawiacz palca małego stopy', 'm', 'Musculus opponens digiti minimi pedis', 'm'],
  'opponens digiti minimi of hand': ['Mięsień przeciwstawiacz palca małego', 'm', 'Musculus opponens digiti minimi', 'm'],
  'brachialis': ['Mięsień ramienny', 'm', 'Musculus brachialis', 'm'],
  'brachioradialis': ['Mięsień ramienno-promieniowy', 'm', 'Musculus brachioradialis', 'm'],
  'coracobrachialis': ['Mięsień kruczo-ramienny', 'm', 'Musculus coracobrachialis', 'm'],
  'anconeus': ['Mięsień łokciowy', 'm', 'Musculus anconeus', 'm'],
  'supinator': ['Mięsień odwracacz', 'm', 'Musculus supinator', 'm'],
  'pronator quadratus': ['Mięsień nawrotny czworoboczny', 'm', 'Musculus pronator quadratus', 'm'],
  'flexor carpi radialis': ['Mięsień zginacz promieniowy nadgarstka', 'm', 'Musculus flexor carpi radialis', 'm'],
  'palmaris longus': ['Mięsień dłoniowy długi', 'm', 'Musculus palmaris longus', 'm'],
  'flexor digitorum superficialis': ['Mięsień zginacz powierzchowny palców', 'm', 'Musculus flexor digitorum superficialis', 'm'],
  'flexor digitorum profundus': ['Mięsień zginacz głęboki palców', 'm', 'Musculus flexor digitorum profundus', 'm'],
  'flexor pollicis longus': ['Mięsień zginacz długi kciuka', 'm', 'Musculus flexor pollicis longus', 'm'],
  'extensor carpi radialis longus': ['Mięsień prostownik promieniowy długi nadgarstka', 'm', 'Musculus extensor carpi radialis longus', 'm'],
  'extensor carpi radialis brevis': ['Mięsień prostownik promieniowy krótki nadgarstka', 'm', 'Musculus extensor carpi radialis brevis', 'm'],
  'extensor carpi ulnaris': ['Mięsień prostownik łokciowy nadgarstka', 'm', 'Musculus extensor carpi ulnaris', 'm'],
  'extensor digitorum': ['Mięsień prostownik palców', 'm', 'Musculus extensor digitorum', 'm'],
  'extensor digiti minimi': ['Mięsień prostownik palca małego', 'm', 'Musculus extensor digiti minimi', 'm'],
  'extensor indicis': ['Mięsień prostownik wskaziciela', 'm', 'Musculus extensor indicis', 'm'],
  'extensor pollicis longus': ['Mięsień prostownik długi kciuka', 'm', 'Musculus extensor pollicis longus', 'm'],
  'extensor pollicis brevis': ['Mięsień prostownik krótki kciuka', 'm', 'Musculus extensor pollicis brevis', 'm'],
  'abductor pollicis longus': ['Mięsień odwodziciel długi kciuka', 'm', 'Musculus abductor pollicis longus', 'm'],
  'abductor pollicis brevis': ['Mięsień odwodziciel krótki kciuka', 'm', 'Musculus abductor pollicis brevis', 'm'],
  'opponens pollicis': ['Mięsień przeciwstawiacz kciuka', 'm', 'Musculus opponens pollicis', 'm'],
  'supraspinatus': ['Mięsień nadgrzebieniowy', 'm', 'Musculus supraspinatus', 'm'],
  'infraspinatus muscle': ['Mięsień podgrzebieniowy', 'm', 'Musculus infraspinatus', 'm'],
  'subscapularis': ['Mięsień podłopatkowy', 'm', 'Musculus subscapularis', 'm'],
  'teres major': ['Mięsień obły większy', 'm', 'Musculus teres major', 'm'],
  'teres minor': ['Mięsień obły mniejszy', 'm', 'Musculus teres minor', 'm'],
  'rhomboid major': ['Mięsień równoległoboczny większy', 'm', 'Musculus rhomboideus major', 'm'],
  'rhomboid minor': ['Mięsień równoległoboczny mniejszy', 'm', 'Musculus rhomboideus minor', 'm'],
  'levator scapulae': ['Mięsień dźwigacz łopatki', 'm', 'Musculus levator scapulae', 'm'],
  'serratus anterior': ['Mięsień zębaty przedni', 'm', 'Musculus serratus anterior', 'm'],
  'serratus posterior superior': ['Mięsień zębaty tylny górny', 'm', 'Musculus serratus posterior superior', 'm'],
  'serratus posterior inferior': ['Mięsień zębaty tylny dolny', 'm', 'Musculus serratus posterior inferior', 'm'],
  'subclavius': ['Mięsień podobojczykowy', 'm', 'Musculus subclavius', 'm'],
  'external oblique': ['Mięsień skośny zewnętrzny brzucha', 'm', 'Musculus obliquus externus abdominis', 'm'],
  'external intercostal muscle': ['Mięsień międzyżebrowy zewnętrzny', 'm', 'Musculus intercostalis externus', 'm'],
  'internal intercostal muscle': ['Mięsień międzyżebrowy wewnętrzny', 'm', 'Musculus intercostalis internus', 'm'],
  'innermost intercostal muscle': ['Mięsień międzyżebrowy najgłębszy', 'm', 'Musculus intercostalis intimus', 'm'],
  'transversus thoracis': ['Mięsień poprzeczny klatki piersiowej', 'm', 'Musculus transversus thoracis', 'm'],
  'sternocleidomastoid': ['Mięsień mostkowo-obojczykowo-sutkowy', 'm', 'Musculus sternocleidomastoideus', 'm'],
  'platysma': ['Mięsień szeroki szyi', 'm', 'Platysma', 'n'],
  'scalenus anterior': ['Mięsień pochyły przedni', 'm', 'Musculus scalenus anterior', 'm'],
  'scalenus medius': ['Mięsień pochyły środkowy', 'm', 'Musculus scalenus medius', 'm'],
  'scalenus posterior': ['Mięsień pochyły tylny', 'm', 'Musculus scalenus posterior', 'm'],
  'sternohyoid': ['Mięsień mostkowo-gnykowy', 'm', 'Musculus sternohyoideus', 'm'],
  'sternothyroid': ['Mięsień mostkowo-tarczowy', 'm', 'Musculus sternothyroideus', 'm'],
  'thyrohyoid': ['Mięsień tarczowo-gnykowy', 'm', 'Musculus thyrohyoideus', 'm'],
  'omohyoid': ['Mięsień łopatkowo-gnykowy', 'm', 'Musculus omohyoideus', 'm'],
  'digastric': ['Mięsień dwubrzuścowy', 'm', 'Musculus digastricus', 'm'],
  'mylohyoid': ['Mięsień żuchwowo-gnykowy', 'm', 'Musculus mylohyoideus', 'm'],
  'geniohyoid': ['Mięsień bródkowo-gnykowy', 'm', 'Musculus geniohyoideus', 'm'],
  'stylohyoid': ['Mięsień rylcowo-gnykowy', 'm', 'Musculus stylohyoideus', 'm'],
  'genioglossus': ['Mięsień bródkowo-językowy', 'm', 'Musculus genioglossus', 'm'],
  'hyoglossus': ['Mięsień gnykowo-językowy', 'm', 'Musculus hyoglossus', 'm'],
  'splenius capitis': ['Mięsień płatowaty głowy', 'm', 'Musculus splenius capitis', 'm'],
  'splenius cervicis': ['Mięsień płatowaty szyi', 'm', 'Musculus splenius cervicis', 'm'],
  'semispinalis capitis': ['Mięsień półkolcowy głowy', 'm', 'Musculus semispinalis capitis', 'm'],
  'semispinalis cervicis': ['Mięsień półkolcowy szyi', 'm', 'Musculus semispinalis cervicis', 'm'],
  'semispinalis thoracis': ['Mięsień półkolcowy klatki piersiowej', 'm', 'Musculus semispinalis thoracis', 'm'],
  'longissimus capitis': ['Mięsień najdłuższy głowy', 'm', 'Musculus longissimus capitis', 'm'],
  'longissimus cervicis': ['Mięsień najdłuższy szyi', 'm', 'Musculus longissimus cervicis', 'm'],
  'longissimus thoracis': ['Mięsień najdłuższy klatki piersiowej', 'm', 'Musculus longissimus thoracis', 'm'],
  'iliocostalis cervicis': ['Mięsień biodrowo-żebrowy szyi', 'm', 'Musculus iliocostalis cervicis', 'm'],
  'iliocostalis thoracis': ['Mięsień biodrowo-żebrowy klatki piersiowej', 'm', 'Musculus iliocostalis thoracis', 'm'],
  'iliocostalis lumborum': ['Mięsień biodrowo-żebrowy lędźwi', 'm', 'Musculus iliocostalis lumborum', 'm'],
  'spinalis': ['Mięsień kolcowy', 'm', 'Musculus spinalis', 'm'],
  'spinalis thoracis': ['Mięsień kolcowy klatki piersiowej', 'm', 'Musculus spinalis thoracis', 'm'],
  'longus capitis': ['Mięsień długi głowy', 'm', 'Musculus longus capitis', 'm'],
  'rectus capitis anterior': ['Mięsień prosty przedni głowy', 'm', 'Musculus rectus capitis anterior', 'm'],
  'rectus capitis lateralis': ['Mięsień prosty boczny głowy', 'm', 'Musculus rectus capitis lateralis', 'm'],
  'rectus capitis posterior major': ['Mięsień prosty tylny większy głowy', 'm', 'Musculus rectus capitis posterior major', 'm'],
  'rectus capitis posterior minor': ['Mięsień prosty tylny mniejszy głowy', 'm', 'Musculus rectus capitis posterior minor', 'm'],
  'obliquus capitis superior': ['Mięsień skośny górny głowy', 'm', 'Musculus obliquus capitis superior', 'm'],
  'obliquus capitis inferior': ['Mięsień skośny dolny głowy', 'm', 'Musculus obliquus capitis inferior', 'm'],
  'superior rectus': ['Mięsień prosty górny', 'm', 'Musculus rectus superior', 'm'],
  'inferior rectus': ['Mięsień prosty dolny', 'm', 'Musculus rectus inferior', 'm'],
  'lateral rectus': ['Mięsień prosty boczny', 'm', 'Musculus rectus lateralis', 'm'],
  'medial rectus': ['Mięsień prosty przyśrodkowy', 'm', 'Musculus rectus medialis', 'm'],
  'superior oblique': ['Mięsień skośny górny', 'm', 'Musculus obliquus superior', 'm'],
  'inferior oblique': ['Mięsień skośny dolny', 'm', 'Musculus obliquus inferior', 'm'],
  'levator palpebrae superioris': ['Mięsień dźwigacz powieki górnej', 'm', 'Musculus levator palpebrae superioris', 'm'],
  'coccygeus': ['Mięsień guziczny', 'm', 'Musculus coccygeus', 'm'],
  'iliococcygeus': ['Mięsień biodrowo-guziczny', 'm', 'Musculus iliococcygeus', 'm'],
  'pubococcygeus': ['Mięsień łonowo-guziczny', 'm', 'Musculus pubococcygeus', 'm'],
  'puborectalis': ['Mięsień łonowo-odbytniczy', 'm', 'Musculus puborectalis', 'm'],
  'external anal sphincter': ['Zwieracz zewnętrzny odbytu', 'm', 'Musculus sphincter ani externus', 'm'],
  'calcaneal tendon': ['Ścięgno piętowe (Achillesa)', 'n', 'Tendo calcaneus', 'm'],
  'iliotibial tract': ['Pasmo biodrowo-piszczelowe', 'n', 'Tractus iliotibialis', 'm'],
  'linea alba': ['Kresa biała', 'f', 'Linea alba', 'f'],

  // --- organs ---
  'skin': ['Skóra', 'f', 'Cutis', 'f'], 'eyebrow': ['Brew', 'f', 'Supercilium', 'n'],
  'stomach': ['Żołądek', 'm', 'Gaster', 'f'], 'spleen': ['Śledziona', 'f', 'Splen', 'm'],
  'pancreas': ['Trzustka', 'f', 'Pancreas', 'n'], 'gallbladder': ['Pęcherzyk żółciowy', 'm', 'Vesica biliaris', 'f'],
  'duodenum': ['Dwunastnica', 'f', 'Duodenum', 'n'], 'esophagus': ['Przełyk', 'm', 'Oesophagus', 'm'],
  'trachea': ['Tchawica', 'f', 'Trachea', 'f'], 'rectum': ['Odbytnica', 'f', 'Rectum', 'n'],
  'appendix': ['Wyrostek robaczkowy', 'm', 'Appendix vermiformis', 'f'],
  'ascending colon': ['Okrężnica wstępująca', 'f', 'Colon ascendens', 'n'],
  'transverse colon': ['Okrężnica poprzeczna', 'f', 'Colon transversum', 'n'],
  'descending colon': ['Okrężnica zstępująca', 'f', 'Colon descendens', 'n'],
  'proximal part of ileum': ['Jelito kręte – część bliższa', 'n', 'Ileum, pars proximalis', 'n'],
  'middle part of ileum': ['Jelito kręte – część środkowa', 'n', 'Ileum, pars media', 'n'],
  'distal part of ileum': ['Jelito kręte – część dalsza', 'n', 'Ileum, pars distalis', 'n'],
  'proximal part of jejunum': ['Jelito czcze – część bliższa', 'n', 'Jejunum, pars proximalis', 'n'],
  'middle part of jejunum': ['Jelito czcze – część środkowa', 'n', 'Jejunum, pars media', 'n'],
  'distal part of jejunum': ['Jelito czcze – część dalsza', 'n', 'Jejunum, pars distalis', 'n'],
  'urinary bladder': ['Pęcherz moczowy', 'm', 'Vesica urinaria', 'f'],
  'uterus': ['Macica', 'f', 'Uterus', 'm'], 'cervix of uterus': ['Szyjka macicy', 'f', 'Cervix uteri', 'f'],
  'uterine tube': ['Jajowód', 'm', 'Tuba uterina', 'f'], 'ovary': ['Jajnik', 'm', 'Ovarium', 'n'],
  'kidney': ['Nerka', 'f', 'Ren', 'm'], 'ureter': ['Moczowód', 'm', 'Ureter', 'm'],
  'adrenal gland': ['Nadnercze', 'n', 'Glandula suprarenalis', 'f'],
  'urethra': ['Cewka moczowa', 'f', 'Urethra', 'f'], 'prostate': ['Gruczoł krokowy', 'm', 'Prostata', 'f'],
  'testis': ['Jądro', 'n', 'Testis', 'm'], 'epididymis': ['Najądrze', 'n', 'Epididymis', 'f'],
  'tongue': ['Język', 'm', 'Lingua', 'f'], 'lip': ['Warga', 'f', 'Labium', 'n'],
  'epiglottis': ['Nagłośnia', 'f', 'Epiglottis', 'f'], 'external ear': ['Ucho zewnętrzne', 'n', 'Auris externa', 'f'],
  'pituitary gland': ['Przysadka', 'f', 'Hypophysis', 'f'], 'pineal body': ['Szyszynka', 'f', 'Glandula pinealis', 'f'],
  'lobe of thymus': ['Płat grasicy', 'm', 'Lobus thymi', 'm'],
  'submandibular gland': ['Ślinianka podżuchwowa', 'f', 'Glandula submandibularis', 'f'],
  'sublingual gland': ['Ślinianka podjęzykowa', 'f', 'Glandula sublingualis', 'f'],
  'lacrimal gland': ['Gruczoł łzowy', 'm', 'Glandula lacrimalis', 'f'],
  'cornea': ['Rogówka', 'f', 'Cornea', 'f'], 'sclera': ['Twardówka', 'f', 'Sclera', 'f'], 'iris': ['Tęczówka', 'f', 'Iris', 'f'],
  'lens': ['Soczewka', 'f', 'Lens', 'f'], 'vitreous body': ['Ciało szkliste', 'n', 'Corpus vitreum', 'n'], 'choroid': ['Naczyniówka', 'f', 'Choroidea', 'f'],
  'main bronchus': ['Oskrzele główne', 'n', 'Bronchus principalis', 'm'],
  'caudate lobe of liver': ['Płat ogoniasty wątroby', 'm', 'Lobus caudatus hepatis', 'm'],
  'gingiva of upper jaw': ['Dziąsło szczęki', 'n', 'Gingiva maxillaris', 'f'], 'gingiva of lower jaw': ['Dziąsło żuchwy', 'n', 'Gingiva mandibularis', 'f'],

  // --- nervous ---
  'cerebellum': ['Móżdżek', 'm', 'Cerebellum', 'n'], 'pons': ['Most', 'm', 'Pons', 'm'],
  'medulla oblongata': ['Rdzeń przedłużony', 'm', 'Medulla oblongata', 'f'], 'midbrain': ['Śródmózgowie', 'n', 'Mesencephalon', 'n'],
  'thalamus': ['Wzgórze', 'n', 'Thalamus', 'm'], 'hypothalamus': ['Podwzgórze', 'n', 'Hypothalamus', 'm'],
  'hippocampus': ['Hipokamp', 'm', 'Hippocampus', 'm'], 'amygdala': ['Ciało migdałowate', 'n', 'Corpus amygdaloideum', 'n'],
  'putamen': ['Skorupa', 'f', 'Putamen', 'n'], 'globus pallidus': ['Gałka blada', 'f', 'Globus pallidus', 'm'],
  'caudate nucleus': ['Jądro ogoniaste', 'n', 'Nucleus caudatus', 'm'], 'insula': ['Wyspa', 'f', 'Insula', 'f'],
  'corpus callosum': ['Ciało modzelowate', 'n', 'Corpus callosum', 'n'], 'fornix of forebrain': ['Sklepienie', 'n', 'Fornix', 'm'],
  'optic chiasm': ['Skrzyżowanie wzrokowe', 'n', 'Chiasma opticum', 'n'], 'optic nerve': ['Nerw wzrokowy (II)', 'm', 'Nervus opticus', 'm'],
  'optic tract': ['Pasmo wzrokowe', 'n', 'Tractus opticus', 'm'], 'trochlear nerve': ['Nerw bloczkowy (IV)', 'm', 'Nervus trochlearis', 'm'],
  'ophthalmic nerve': ['Nerw oczny', 'm', 'Nervus ophthalmicus', 'm'], 'frontal nerve': ['Nerw czołowy', 'm', 'Nervus frontalis', 'm'],
  'lacrimal nerve': ['Nerw łzowy', 'm', 'Nervus lacrimalis', 'm'], 'nasociliary nerve': ['Nerw nosowo-rzęskowy', 'm', 'Nervus nasociliaris', 'm'],
  'occipital lobe': ['Płat potyliczny', 'm', 'Lobus occipitalis', 'm'], 'lateral ventricle': ['Komora boczna', 'f', 'Ventriculus lateralis', 'm'],
  'third ventricle': ['Komora trzecia', 'f', 'Ventriculus tertius', 'm'], 'fourth ventricle': ['Komora czwarta', 'f', 'Ventriculus quartus', 'm'],
  'precentral gyrus': ['Zakręt przedśrodkowy', 'm', 'Gyrus precentralis', 'm'], 'postcentral gyrus': ['Zakręt zaśrodkowy', 'm', 'Gyrus postcentralis', 'm'],
  'superior frontal gyrus': ['Zakręt czołowy górny', 'm', 'Gyrus frontalis superior', 'm'], 'middle frontal gyrus': ['Zakręt czołowy środkowy', 'm', 'Gyrus frontalis medius', 'm'],
  'inferior frontal gyrus': ['Zakręt czołowy dolny', 'm', 'Gyrus frontalis inferior', 'm'], 'cingulate gyrus': ['Zakręt obręczy', 'm', 'Gyrus cinguli', 'm'],
  'middle temporal gyrus': ['Zakręt skroniowy środkowy', 'm', 'Gyrus temporalis medius', 'm'], 'inferior temporal gyrus': ['Zakręt skroniowy dolny', 'm', 'Gyrus temporalis inferior', 'm'],
  'angular gyrus': ['Zakręt kątowy', 'm', 'Gyrus angularis', 'm'], 'supramarginal gyrus': ['Zakręt nadbrzeżny', 'm', 'Gyrus supramarginalis', 'm'],
  'fusiform gyrus': ['Zakręt wrzecionowaty', 'm', 'Gyrus fusiformis', 'm'], 'parahippocampal gyrus': ['Zakręt przyhipokampowy', 'm', 'Gyrus parahippocampalis', 'm'],
  'superior parietal lobule': ['Płacik ciemieniowy górny', 'm', 'Lobulus parietalis superior', 'm'],
  'superior colliculus': ['Wzgórek górny', 'm', 'Colliculus superior', 'm'], 'inferior colliculus': ['Wzgórek dolny', 'm', 'Colliculus inferior', 'm'],
  'brachium of superior colliculus': ['Ramię wzgórka górnego', 'n', 'Brachium colliculi superioris', 'n'], 'brachium of inferior colliculus': ['Ramię wzgórka dolnego', 'n', 'Brachium colliculi inferioris', 'n'],
  'central canal of spinal cord': ['Kanał środkowy rdzenia kręgowego', 'm', 'Canalis centralis', 'm'], 'cerebral aqueduct': ['Wodociąg mózgu', 'm', 'Aqueductus mesencephali', 'm'],
  'commissure of fornix of forebrain': ['Spoidło sklepienia', 'n', 'Commissura fornicis', 'f'], 'choroid plexus of cerebral hemisphere': ['Splot naczyniówkowy komory bocznej', 'm', 'Plexus choroideus ventriculi lateralis', 'm'],
  'mammillary body': ['Ciało suteczkowate', 'n', 'Corpus mammillare', 'n'], 'stria medullaris of thalamus': ['Prążek rdzenny wzgórza', 'm', 'Stria medullaris thalami', 'f'],
  'orbital gyrus': ['Zakręty oczodołowe', 'p', 'Gyri orbitales', 'pm'], 'septum of telencephalon': ['Przegroda przezroczysta', 'f', 'Septum pellucidum', 'n'],
  'anterior part of superior temporal gyrus': ['Część przednia zakrętu skroniowego górnego', 'f', 'Pars anterior gyri temporalis superioris', 'f'],
  'posterior part of superior temporal gyrus': ['Część tylna zakrętu skroniowego górnego', 'f', 'Pars posterior gyri temporalis superioris', 'f'],
  'tentorium cerebelli': ['Namiot móżdżku', 'm', 'Tentorium cerebelli', 'n'],
  'white matter of cerebral hemisphere': ['Istota biała półkuli mózgu', 'f', 'Substantia alba hemispherii', 'f'],

  // --- heart & great vessels ---
  'arch of aorta': ['Łuk aorty', 'm', 'Arcus aortae', 'm'], 'ascending aorta': ['Aorta wstępująca', 'f', 'Aorta ascendens', 'f'],
  'abdominal aorta': ['Aorta brzuszna', 'f', 'Aorta abdominalis', 'f'], 'thoracic aorta': ['Aorta piersiowa', 'f', 'Aorta thoracica', 'f'],
  'wall of atrium': ['Ściana przedsionka', 'f', 'Paries atrii', 'm'], 'wall of ventricle': ['Ściana komory serca', 'f', 'Paries ventriculi', 'm'],
  'brachiocephalic artery': ['Pień ramienno-głowowy', 'm', 'Truncus brachiocephalicus', 'm'], 'basilar artery': ['Tętnica podstawna', 'f', 'Arteria basilaris', 'f'],
  'azygos vein': ['Żyła nieparzysta', 'f', 'Vena azygos', 'f'],
};


// Nerves (Z-Anatomy). Latin plural genders: pm, pf, pn.
Object.assign(D, {
  'spinal cord': ['Rdzeń kręgowy', 'm', 'Medulla spinalis', 'f'], 'cauda equina': ['Ogon koński', 'm', 'Cauda equina', 'f'],
  'spinal ganglion': ['Zwoje rdzeniowe', 'p', 'Ganglia spinalia', 'pn'],
  'olfactory nerve': ['Nerw węchowy (I)', 'm', 'Nervus olfactorius', 'm'], 'oculomotor nerve': ['Nerw okoruchowy (III)', 'm', 'Nervus oculomotorius', 'm'],
  'trigeminal nerve': ['Nerw trójdzielny (V)', 'm', 'Nervus trigeminus', 'm'], 'abducens nerve': ['Nerw odwodzący (VI)', 'm', 'Nervus abducens', 'm'],
  'facial nerve': ['Nerw twarzowy (VII)', 'm', 'Nervus facialis', 'm'], 'vestibulocochlear nerve': ['Nerw przedsionkowo-ślimakowy (VIII)', 'm', 'Nervus vestibulocochlearis', 'm'],
  'glossopharyngeal nerve': ['Nerw językowo-gardłowy (IX)', 'm', 'Nervus glossopharyngeus', 'm'], 'vagus nerve': ['Nerw błędny (X)', 'm', 'Nervus vagus', 'm'],
  'accessory nerve': ['Nerw dodatkowy (XI)', 'm', 'Nervus accessorius', 'm'], 'hypoglossal nerve': ['Nerw podjęzykowy (XII)', 'm', 'Nervus hypoglossus', 'm'],
  'cochlear nerve': ['Nerw ślimakowy', 'm', 'Nervus cochlearis', 'm'], 'vestibular nerve': ['Nerw przedsionkowy', 'm', 'Nervus vestibularis', 'm'],
  'chorda tympani': ['Struna bębenkowa', 'f', 'Chorda tympani', 'f'], 'maxillary nerve': ['Nerw szczękowy', 'm', 'Nervus maxillaris', 'm'],
  'buccal nerve': ['Nerw policzkowy', 'm', 'Nervus buccalis', 'm'], 'inferior alveolar nerve': ['Nerw zębodołowy dolny', 'm', 'Nervus alveolaris inferior', 'm'],
  'lingual nerve': ['Nerw językowy', 'm', 'Nervus lingualis', 'm'], 'mental nerve': ['Nerw bródkowy', 'm', 'Nervus mentalis', 'm'],
  'nerve to mylohyoid muscle': ['Nerw żuchwowo-gnykowy', 'm', 'Nervus mylohyoideus', 'm'],
  'anterior root of spinal nerve': ['Korzenie przednie nerwów rdzeniowych', 'p', 'Radices anteriores nervorum spinalium', 'pf'],
  'posterior root of spinal nerve': ['Korzenie tylne nerwów rdzeniowych', 'p', 'Radices posteriores nervorum spinalium', 'pf'],
  'intercostal nerves': ['Nerwy międzyżebrowe', 'p', 'Nervi intercostales', 'pm'],
  'sympathetic trunk': ['Pień współczulny', 'm', 'Truncus sympathicus', 'm'], 'ganglia of sympathetic trunk': ['Zwoje pnia współczulnego', 'p', 'Ganglia trunci sympathici', 'pn'],
  'sympathetic nerves': ['Nerwy współczulne', 'p', 'Nervi sympathici', 'pm'],
  'roots of brachial plexus': ['Korzenie splotu ramiennego', 'p', 'Radices plexus brachialis', 'pf'],
  'superior trunk of brachial plexus': ['Pień górny splotu ramiennego', 'm', 'Truncus superior plexus brachialis', 'm'],
  'middle trunk of brachial plexus': ['Pień środkowy splotu ramiennego', 'm', 'Truncus medius plexus brachialis', 'm'],
  'inferior trunk of brachial plexus': ['Pień dolny splotu ramiennego', 'm', 'Truncus inferior plexus brachialis', 'm'],
  'posterior cord of brachial plexus': ['Pęczek tylny splotu ramiennego', 'm', 'Fasciculus posterior plexus brachialis', 'm'],
  'dorsal scapular nerve': ['Nerw grzbietowy łopatki', 'm', 'Nervus dorsalis scapulae', 'm'], 'long thoracic nerve': ['Nerw piersiowy długi', 'm', 'Nervus thoracicus longus', 'm'],
  'subclavian nerve': ['Nerw podobojczykowy', 'm', 'Nervus subclavius', 'm'], 'suprascapular nerve': ['Nerw nadłopatkowy', 'm', 'Nervus suprascapularis', 'm'],
  'lateral pectoral nerve': ['Nerw piersiowy boczny', 'm', 'Nervus pectoralis lateralis', 'm'], 'medial pectoral nerve': ['Nerw piersiowy przyśrodkowy', 'm', 'Nervus pectoralis medialis', 'm'],
  'superior subscapular nerve': ['Nerw podłopatkowy górny', 'm', 'Nervus subscapularis superior', 'm'], 'inferior subscapular nerve': ['Nerw podłopatkowy dolny', 'm', 'Nervus subscapularis inferior', 'm'],
  'thoracodorsal nerve': ['Nerw piersiowo-grzbietowy', 'm', 'Nervus thoracodorsalis', 'm'], 'axillary nerve': ['Nerw pachowy', 'm', 'Nervus axillaris', 'm'],
  'superior lateral brachial cutaneous nerve': ['Nerw skórny boczny górny ramienia', 'm', 'Nervus cutaneus brachii lateralis superior', 'm'],
  'inferior lateral brachial cutaneous nerve': ['Nerw skórny boczny dolny ramienia', 'm', 'Nervus cutaneus brachii lateralis inferior', 'm'],
  'medial brachial cutaneous nerve': ['Nerw skórny przyśrodkowy ramienia', 'm', 'Nervus cutaneus brachii medialis', 'm'],
  'medial antebrachial cutaneous nerve': ['Nerw skórny przyśrodkowy przedramienia', 'm', 'Nervus cutaneus antebrachii medialis', 'm'],
  'lateral antebrachial cutaneous nerve': ['Nerw skórny boczny przedramienia', 'm', 'Nervus cutaneus antebrachii lateralis', 'm'],
  'posterior antebrachial cutaneous nerve': ['Nerw skórny tylny przedramienia', 'm', 'Nervus cutaneus antebrachii posterior', 'm'],
  'musculocutaneous nerve': ['Nerw mięśniowo-skórny', 'm', 'Nervus musculocutaneus', 'm'], 'radial nerve': ['Nerw promieniowy', 'm', 'Nervus radialis', 'm'],
  'median nerve': ['Nerw pośrodkowy', 'm', 'Nervus medianus', 'm'], 'ulnar nerve': ['Nerw łokciowy', 'm', 'Nervus ulnaris', 'm'],
  'anterior interosseous nerve of forearm': ['Nerw międzykostny przedni przedramienia', 'm', 'Nervus interosseus antebrachii anterior', 'm'],
  'posterior interosseous nerve of forearm': ['Nerw międzykostny tylny przedramienia', 'm', 'Nervus interosseus antebrachii posterior', 'm'],
  'communicating branch of median nerve with ulnar nerve': ['Gałąź łącząca nerwu pośrodkowego z nerwem łokciowym', 'f', 'Ramus communicans cum nervo ulnari', 'm'],
  'iliohypogastric nerve': ['Nerw biodrowo-podbrzuszny', 'm', 'Nervus iliohypogastricus', 'm'], 'ilio-inguinal nerve': ['Nerw biodrowo-pachwinowy', 'm', 'Nervus ilioinguinalis', 'm'],
  'genitofemoral nerve': ['Nerw płciowo-udowy', 'm', 'Nervus genitofemoralis', 'm'], 'lateral femoral cutaneous nerve': ['Nerw skórny boczny uda', 'm', 'Nervus cutaneus femoris lateralis', 'm'],
  'femoral nerve': ['Nerw udowy', 'm', 'Nervus femoralis', 'm'], 'obturator nerve': ['Nerw zasłonowy', 'm', 'Nervus obturatorius', 'm'],
  'saphenous nerve': ['Nerw udowo-goleniowy', 'm', 'Nervus saphenus', 'm'], 'superior gluteal nerve': ['Nerw pośladkowy górny', 'm', 'Nervus gluteus superior', 'm'],
  'nerve to piriformis muscle': ['Nerw mięśnia gruszkowatego', 'm', 'Nervus musculi piriformis', 'm'],
  'nerve to quadratus femoris muscle': ['Nerw mięśnia czworobocznego uda', 'm', 'Nervus musculi quadrati femoris', 'm'],
  'posterior femoral cutaneous nerve': ['Nerw skórny tylny uda', 'm', 'Nervus cutaneus femoris posterior', 'm'], 'pudendal nerve': ['Nerw sromowy', 'm', 'Nervus pudendus', 'm'],
  'sciatic nerve': ['Nerw kulszowy', 'm', 'Nervus ischiadicus', 'm'], 'tibial nerve': ['Nerw piszczelowy', 'm', 'Nervus tibialis', 'm'],
  'common fibular nerve': ['Nerw strzałkowy wspólny', 'm', 'Nervus fibularis communis', 'm'], 'deep fibular nerve': ['Nerw strzałkowy głęboki', 'm', 'Nervus fibularis profundus', 'm'],
  'superficial fibular nerve': ['Nerw strzałkowy powierzchowny', 'm', 'Nervus fibularis superficialis', 'm'],
  'medial sural cutaneous nerve': ['Nerw skórny przyśrodkowy łydki', 'm', 'Nervus cutaneus surae medialis', 'm'], 'sural nerve': ['Nerw łydkowy', 'm', 'Nervus suralis', 'm'],
  'medial plantar nerve': ['Nerw podeszwowy przyśrodkowy', 'm', 'Nervus plantaris medialis', 'm'], 'lateral plantar nerve': ['Nerw podeszwowy boczny', 'm', 'Nervus plantaris lateralis', 'm'],
  'medial dorsal cutaneous nerve of foot': ['Nerw skórny grzbietowy przyśrodkowy stopy', 'm', 'Nervus cutaneus dorsalis medialis', 'm'],
  'intermediate dorsal cutaneous nerve of foot': ['Nerw skórny grzbietowy pośredni stopy', 'm', 'Nervus cutaneus dorsalis intermedius', 'm'],
});
// "<branch> of <nerve>": Polish/Latin branch name + nerve genitive.
const BRANCH = {
  'muscular branches': ['Gałęzie mięśniowe', 'Rami musculares'], 'anterior branch': ['Gałąź przednia', 'Ramus anterior'], 'posterior branch': ['Gałąź tylna', 'Ramus posterior'],
  'deep branch': ['Gałąź głęboka', 'Ramus profundus'], 'superficial branch': ['Gałąź powierzchowna', 'Ramus superficialis'], 'dorsal branch': ['Gałąź grzbietowa', 'Ramus dorsalis'],
  'palmar branch': ['Gałąź dłoniowa', 'Ramus palmaris'], 'meningeal branch': ['Gałąź oponowa', 'Ramus meningeus'],
  'anterior division': ['Gałąź przednia', 'Divisio anterior'], 'posterior division': ['Gałąź tylna', 'Divisio posterior'],
  'common palmar digital branches': ['Nerwy palcowe dłoniowe wspólne', 'Nervi digitales palmares communes'], 'proper palmar digital branches': ['Nerwy palcowe dłoniowe właściwe', 'Nervi digitales palmares proprii'],
  'dorsal digital branches': ['Nerwy palcowe grzbietowe', 'Nervi digitales dorsales'],
  'common plantar digital branches': ['Nerwy palcowe podeszwowe wspólne', 'Nervi digitales plantares communes'], 'proper plantar digital branches': ['Nerwy palcowe podeszwowe właściwe', 'Nervi digitales plantares proprii'],
  'anterior cutaneous branches': ['Gałęzie skórne przednie', 'Rami cutanei anteriores'], 'femoral branch': ['Gałąź udowa', 'Ramus femoralis'], 'genital branch': ['Gałąź płciowa', 'Ramus genitalis'],
  'infrapatellar branch': ['Gałąź podrzepkowa', 'Ramus infrapatellaris'], 'medial crural cutaneous branches': ['Gałęzie skórne przyśrodkowe goleni', 'Rami cutanei cruris mediales'],
  'sural communicating branch': ['Gałąź łącząca strzałkowa', 'Ramus communicans fibularis'],
  'anterior root': ['Korzeń przedni', 'Radix anterior'], 'posterior root': ['Korzeń tylny', 'Radix posterior'],
  'motor root': ['Korzeń ruchowy', 'Radix motoria'], 'sensory root': ['Korzeń czuciowy', 'Radix sensoria'],
};
const NERVE_GEN = {
  'radial nerve': ['nerwu promieniowego', 'nervi radialis'], 'ulnar nerve': ['nerwu łokciowego', 'nervi ulnaris'], 'median nerve': ['nerwu pośrodkowego', 'nervi mediani'],
  'axillary nerve': ['nerwu pachowego', 'nervi axillaris'], 'medial antebrachial cutaneous nerve': ['nerwu skórnego przyśrodkowego przedramienia', 'nervi cutanei antebrachii medialis'],
  'obturator nerve': ['nerwu zasłonowego', 'nervi obturatorii'], 'femoral nerve': ['nerwu udowego', 'nervi femoralis'], 'saphenous nerve': ['nerwu udowo-goleniowego', 'nervi sapheni'],
  'genitofemoral nerve': ['nerwu płciowo-udowego', 'nervi genitofemoralis'], 'deep fibular nerve': ['nerwu strzałkowego głębokiego', 'nervi fibularis profundi'],
  'superficial fibular nerve': ['nerwu strzałkowego powierzchownego', 'nervi fibularis superficialis'], 'common fibular nerve': ['nerwu strzałkowego wspólnego', 'nervi fibularis communis'],
  'lateral plantar nerve': ['nerwu podeszwowego bocznego', 'nervi plantaris lateralis'], 'medial plantar nerve': ['nerwu podeszwowego przyśrodkowego', 'nervi plantaris medialis'],
  'mandibular nerve': ['nerwu żuchwowego', 'nervi mandibularis'], 'maxillary nerve': ['nerwu szczękowego', 'nervi maxillaris'], 'trigeminal nerve': ['nerwu trójdzielnego', 'nervi trigemini'],
  'posterior femoral cutaneous nerve': ['nerwu skórnego tylnego uda', 'nervi cutanei femoris posterioris'],
  'superior trunk of brachial plexus': ['pnia górnego splotu ramiennego', 'trunci superioris plexus brachialis'],
  'middle trunk of brachial plexus': ['pnia środkowego splotu ramiennego', 'trunci medii plexus brachialis'],
  'inferior trunk of brachial plexus': ['pnia dolnego splotu ramiennego', 'trunci inferioris plexus brachialis'],
};

const PARTS = { // "X of <muscle>" -> Polish/Latin pattern (uses muscle genitive)
  'long head': ['Głowa długa', 'Caput longum'], 'short head': ['Głowa krótka', 'Caput breve'],
  'lateral head': ['Głowa boczna', 'Caput laterale'], 'medial head': ['Głowa przyśrodkowa', 'Caput mediale'],
  'humeral head': ['Głowa ramienna', 'Caput humerale'], 'ulnar head': ['Głowa łokciowa', 'Caput ulnare'],
  'oblique head': ['Głowa skośna', 'Caput obliquum'], 'transverse head': ['Głowa poprzeczna', 'Caput transversum'],
  'superficial head': ['Głowa powierzchowna', 'Caput superficiale'],
  'acromial part': ['Część barkowa', 'Pars acromialis'], 'clavicular part': ['Część obojczykowa', 'Pars clavicularis'],
  'spinal part': ['Część grzebieniowa', 'Pars spinalis'], 'sternocostal part': ['Część mostkowo-żebrowa', 'Pars sternocostalis'],
  'abdominal part': ['Część brzuszna', 'Pars abdominalis'], 'ascending part': ['Część wstępująca', 'Pars ascendens'],
  'descending part': ['Część zstępująca', 'Pars descendens'], 'transverse part': ['Część poprzeczna', 'Pars transversa'],
  'oblique part': ['Część skośna', 'Pars obliqua'], 'straight part': ['Część prosta', 'Pars recta'],
  'superior oblique part': ['Część skośna górna', 'Pars obliqua superior'], 'inferior oblique part': ['Część skośna dolna', 'Pars obliqua inferior'],
  'vertical intermediate part': ['Część pionowa pośrednia', 'Pars verticalis'],
};

const ORD_ADJ = { first: 'I', second: 'II', third: 'III', fourth: 'IV', fifth: 'V' };
const FINGER = { thumb: ['kciuka', 'pollicis'], 'index finger': ['palca wskazującego', 'digiti II manus'], 'middle finger': ['palca środkowego', 'digiti III manus'], 'ring finger': ['palca serdecznego', 'digiti IV manus'], 'little finger': ['palca małego ręki', 'digiti V manus'], 'big toe': ['palucha', 'hallucis'], 'second toe': ['palca II stopy', 'digiti II pedis'], 'third toe': ['palca III stopy', 'digiti III pedis'], 'fourth toe': ['palca IV stopy', 'digiti IV pedis'], 'little toe': ['palca małego stopy', 'digiti V pedis'] };
const PHAL = { proximal: ['Paliczek bliższy', 'Phalanx proximalis'], middle: ['Paliczek środkowy', 'Phalanx media'], distal: ['Paliczek dalszy', 'Phalanx distalis'] };
const VERT = { cervical: ['szyjny', 'cervicalis', 'C'], thoracic: ['piersiowy', 'thoracica', 'Th'], lumbar: ['lędźwiowy', 'lumbalis', 'L'] };
const TOOTH = { 'central secondary incisor': ['Siekacz przyśrodkowy', 'Dens incisivus medialis'], 'lateral secondary incisor': ['Siekacz boczny', 'Dens incisivus lateralis'], 'secondary canine': ['Kieł', 'Dens caninus'], 'first secondary premolar': ['Ząb przedtrzonowy pierwszy', 'Dens premolaris primus'], 'second secondary premolar': ['Ząb przedtrzonowy drugi', 'Dens premolaris secundus'], 'first secondary molar': ['Ząb trzonowy pierwszy', 'Dens molaris primus'], 'second secondary molar': ['Ząb trzonowy drugi', 'Dens molaris secundus'] };

function sideOf(en) {
  const m = en.match(/\b(left|right)\b/i);
  return m ? m[1].toLowerCase() : null;
}
function stripSide(en) { return en.replace(/\b(left|right)\s+/ig, '').replace(/\s+/g, ' ').trim(); }
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export function translate(en) {
  const side = sideOf(en);
  const base = stripSide(en).toLowerCase();
  const sp = g => side ? ' ' + SIDE_PL[side][g] : '';
  const sl = g => side ? ' ' + SIDE_LA[side][g] : '';
  const sideWord = side === 'left' ? 'lewy' : side === 'right' ? 'prawy' : null;
  let r;

  const d = D[base];
  if (d) r = { pl: d[0] + sp(d[1]), la: d[2] + sl(d[3]) };

  // heads/parts of muscles
  if (!r) {
    const m = base.match(/^(.+?) of (.+)$/);
    if (m && PARTS[m[1]] && D[m[2]] && D[m[2]][4]) {
      const mu = D[m[2]];
      r = { pl: `${PARTS[m[1]][0]} ${mu[4]}${side ? (side === 'left' ? ' lewego' : ' prawego') : ''}`, la: `${PARTS[m[1]][1]} ${mu[5]}${side ? (side === 'left' ? ' sinistri' : ' dextri') : ''}` };
    }
  }
  // branches of nerves
  if (!r) {
    const m = base.match(/^(.+?) of (.+)$/);
    if (m && BRANCH[m[1]] && NERVE_GEN[m[2]]) {
      const b = BRANCH[m[1]], n = NERVE_GEN[m[2]];
      r = { pl: `${b[0]} ${n[0]}${side ? (side === 'left' ? ' lewego' : ' prawego') : ''}`, la: `${b[1]} ${n[1]}${side ? (side === 'left' ? ' sinistri' : ' dextri') : ''}` };
    }
  }
  // vertebrae
  if (!r) {
    const m = base.match(/^(\w+) (cervical|thoracic|lumbar) vertebra$/);
    if (m && ORD_ROMAN[m[1]]) { const v = VERT[m[2]]; r = { pl: `Kręg ${v[0]} ${ORD_ROMAN[m[1]]}`, la: `Vertebra ${v[1]} ${ORD_ROMAN[m[1]]}` }; }
  }
  if (!r) {
    const m = base.match(/^intervertebral disk of (\w+) (cervical|thoracic|lumbar) vertebra$/);
    if (m && ORD_ROMAN[m[1]]) { const v = VERT[m[2]]; r = { pl: `Krążek międzykręgowy ${v[2]}${ORD_ROMAN[m[1]]}`, la: `Discus intervertebralis ${v[2]}${ORD_ROMAN[m[1]]}` }; }
  }
  if (!r && base === 'intervertebral disk of axis') r = { pl: 'Krążek międzykręgowy C2–C3', la: 'Discus intervertebralis C2–C3' };
  // ribs, costal cartilages, metacarpals, metatarsals
  if (!r) {
    let m = base.match(/^(\w+) rib$/);
    if (m && ORD_ROMAN[m[1]]) r = { pl: `Żebro ${ORD_ROMAN[m[1]]}${sp('n')}`, la: `Costa ${ORD_ROMAN[m[1]]}${sl('f')}` };
    m = base.match(/^(\w+) costal cartilage$/);
    if (!r && m && ORD_ROMAN[m[1]]) r = { pl: `Chrząstka żebrowa ${ORD_ROMAN[m[1]]}${sp('f')}`, la: `Cartilago costalis ${ORD_ROMAN[m[1]]}${sl('f')}` };
    m = base.match(/^(\w+) (metacarpal|metatarsal) bone$/);
    if (!r && m && ORD_ADJ[m[1]]) r = m[2] === 'metacarpal'
      ? { pl: `Kość śródręcza ${ORD_ADJ[m[1]]}${sp('f')}`, la: `Os metacarpi ${ORD_ADJ[m[1]]}${sl('n')}` }
      : { pl: `Kość śródstopia ${ORD_ADJ[m[1]]}${sp('f')}`, la: `Os metatarsi ${ORD_ADJ[m[1]]}${sl('n')}` };
  }
  // phalanges
  if (!r) {
    const m = base.match(/^(proximal|middle|distal) phalanx of (.+)$/);
    if (m && FINGER[m[2]]) r = { pl: `${PHAL[m[1]][0]} ${FINGER[m[2]][0]}${sp('m')}`, la: `${PHAL[m[1]][1]} ${FINGER[m[2]][1]}${sl('f')}` };
  }
  // teeth
  if (!r) {
    const m = base.match(/^(upper|lower) (.+) tooth$/);
    if (m && TOOTH[m[2]]) r = { pl: `${TOOTH[m[2]][0]} ${m[1] === 'upper' ? 'górny' : 'dolny'}${sideWord ? ' ' + sideWord : ''}`, la: `${TOOTH[m[2]][1]} ${m[1] === 'upper' ? 'superior' : 'inferior'}${sl('m')}` };
  }
  // generic vessel / nerve fallbacks: keep English, but say what it is
  if (!r) return { pl: null, la: null, en, side };
  return { pl: cap(r.pl), la: r.la, en, side };
}

export const LAYER_PL = { skin: 'Skóra', muscular: 'Mięśnie', skeletal: 'Kości', organs: 'Narządy', vascular: 'Krążenie', nervous: 'Nerwy' };
