"""Every pronunciation item on the LING406 site.

kind:
  real         one human recording, only trimmed, level-matched and re-encoded
  real-joined  two or more human recordings played one after another
  real-edited  a human recording with one documented edit (see 'edit')
  synth        Kokoro-82M neural speech synthesis from explicit phonemes or text
  site         an existing Module II clip reused as it is (its own label is kept)

match: JavaScript regular-expression sources. A match turns that text into a play
button wherever it appears in the notes, transcripts, guides and study tools.
"""
P='Peter Isotalo'; DN='Denelson83'
def C(name, what): return {'commons': name, 'heard': what}
def S(ph, text=None): return {'synth': ph, 'text': text}
SW_NOTE=' Peter Isotalo recorded it as a reference sound for the IPA chart. He describes himself as raised in Stockholm and Moscow. In Swedish, [t d] are usually dental and [b d g] are voiced all through the closure, so these can sound a little different from typical English.'
SEP=r"\s*(?:-|–|—|→|->|-->|/|,)\s*"
def pair(a,b): return [rf"\b{a}{SEP}{b}\b"]
def q(*ws): # quoted word forms
    out=[]
    for w in ws: out+= [rf"[“\"‘']{w}[”\"’']"]
    return out
def tok(*ts): # IPA tokens written between slashes or brackets
    import re
    return [re.escape(t) for t in ts]

ITEMS = [
# ---------------- Module I · Lecture 01–02 · speech sounds ----------------
dict(id='p', modules=['m1','m2','m3'], label='/p/', heard='[pa] then [apa]', kind='real', parts=[C('Voiceless bilabial plosive.ogg','[pa apa]')], match=tok('/p/')),
dict(id='b', modules=['m1','m2','m3'], label='/b/', heard='[ba] then [aba].'+SW_NOTE, kind='real', parts=[C('Voiced bilabial plosive.ogg','[ba aba]')], match=tok('/b/','[b]')),
dict(id='t', modules=['m1','m2'], label='/t/', heard='[ta] then [ata].'+SW_NOTE, kind='real', parts=[C('Voiceless alveolar plosive.ogg','[ta ata]')], match=tok('/t/')),
dict(id='d', modules=['m1','m2'], label='/d/', heard='[da] then [ada].'+SW_NOTE, kind='real', parts=[C('Voiced alveolar plosive.ogg','[da ada]')], match=tok('/d/')),
dict(id='k', modules=['m1','m2'], label='/k/', heard='[ka] then [aka]', kind='real', parts=[C('Voiceless velar plosive.ogg','[ka aka]')], match=tok('/k/')),
dict(id='g', modules=['m1','m2'], label='/g/', heard='[aɡa], with [ɡ] between two vowels.'+SW_NOTE, kind='real', parts=[C('Voiced velar plosive.ogg','[aɡa]')], match=tok('/g/','/ɡ/')),
dict(id='s', modules=['m1'], label='/s/', heard='[sa] then [asa]', kind='real', parts=[C('Voiceless alveolar sibilant.ogg','[sa asa]')], match=tok('/s/')),
dict(id='m', modules=['m1','m2'], label='/m/', heard='[ma] then [ama]', kind='real', parts=[C('Bilabial nasal.ogg','[ma ama]')], match=tok('/m/')),
dict(id='n', modules=['m2'], label='/n/', heard='[na] then [ana]', kind='real', parts=[C('Alveolar nasal.ogg','[na ana]')], match=tok('/n/')),
dict(id='ng', modules=['m2'], label='/ŋ/', heard='[ŋa] then [aŋa]. English never starts a word with [ŋ], but the IPA reference recording does', kind='real', parts=[C('Velar nasal.ogg','[ŋa aŋa]')], match=tok('/ŋ/','[ŋ]')),
dict(id='l', modules=['m2'], label='/l/', heard='[la] then [ala]', kind='real', parts=[C('Alveolar lateral approximant.ogg','[la ala]')], match=tok('/l/')),
dict(id='r', modules=['m2'], label='/r/ (English [ɹ])', heard='[ɹa] then [aɹa]', kind='real', parts=[C('Alveolar approximant.ogg','[ɹa aɹa]')], match=[r"(?<![A-Za-z])/r/(?![A-Za-z])"]),
dict(id='bp', modules=['m1'], label='/b/ – /p/ (bear – pear)', heard='the English minimal pair bear, then pear (one US speaker)', kind='real-joined', parts=[C('En-us-bear.ogg','bear'),C('En-us-pear.ogg','pear')], match=[r"/b/\s*(?:-|–|—|and|vs\.?)\s*/p/"]),
dict(id='td', modules=['m1'], label='/t/ – /d/ (tie – die)', heard='the English minimal pair tie, then die', kind='real-joined', parts=[C('En-us-tie.ogg','tie'),C('En-us-die.ogg','die')], match=[r"/t/\s*(?:-|–|—|and|vs\.?)\s*/d/"]),
dict(id='kg', modules=['m1'], label='/k/ – /g/ (coat – goat)', heard='the English minimal pair coat, then goat', kind='real-joined', parts=[C('En-us-coat.ogg','coat'),C('En-us-goat.ogg','goat')], match=[r"/k/\s*(?:-|–|—|and|vs\.?)\s*/[gɡ]/"]),
dict(id='ph', modules=['m1'], label='[pʰ] as in pin', heard='the English word pin, which starts with aspirated [pʰ] (a [p] followed by a puff of air)', kind='real', parts=[C('En-us-pin.ogg','pin')], match=tok('[pʰ]','[ph]','[pʰɪn]')),
dict(id='p-unasp', modules=['m1'], label='[p] as in spin', heard='the English word spin, whose [p] after [s] has no aspiration', kind='real', parts=[C('En-us-spin.ogg','spin')], match=tok('[p]','[spɪn]')),
dict(id='pin-spin', modules=['m1'], label='pin – spin', heard='pin, then spin (two US speakers, so listen for aspiration (the puff of air) rather than the voice)', kind='real-joined', parts=[C('En-us-pin.ogg','pin'),C('En-us-spin.ogg','spin')], match=pair('pin','spin')),
dict(id='pot-spot-stop', modules=['m1'], label='pot · spot · stop', heard='pot, spot, stop said by one US speaker in citation form (each word said carefully on its own). The Praat window on the slide shows a different recording', kind='real-joined', parts=[C('En-us-pot.ogg','pot'),C('En-us-spot.ogg','spot'),C('En-us-stop.ogg','stop')], match=[r"\bpot\s*(?:,|_|·)?\s*spot\s*(?:,|_|·|and)?\s*(?:and\s+)?stop\b"]),
dict(id='stop-released', modules=['m1'], label='[stɑpʰ]', heard='stop said in citation form (carefully, on its own). The final [p] has a soft release burst at the very end', kind='real', parts=[C('En-us-stop.ogg','stop')], match=tok('[stɑpʰ]')),
dict(id='stop-unreleased', modules=['m1'], label='[stɑp̚]', heard='the same recording of stop with the final release burst cut out, so the [p] closes and never opens', kind='real-edited', parts=[C('En-us-stop.ogg','stop')], edit='cut-final-release', match=tok('[stɑp̚]','[p̚]')),
dict(id='stop-forms', modules=['m1'], label='stop · stops · stopped · stopping', heard='stop, stops, stopped, stopping (three speakers)', kind='real-joined', parts=[C('En-us-stop.ogg','stop'),C('LL-Q1860 (eng)-Grendelkhan-stops.wav','stops'),C('En-us-stopped.ogg','stopped'),C('En-us-stopping.ogg','stopping')], match=[r"[“\"]stop,?[”\"],?\s*[“\"]stops,?[”\"],?\s*[“\"]stopped,?[”\"],?\s*(?:and\s+)?[“\"]stopping,?[”\"]"]),
dict(id='sbarro-sp', modules=['m1'], label='[spɑroʊ]', heard='the name Sbarro said with [sp]', kind='synth', parts=[S('spˈɑːɹoʊ')], match=tok('[spɑroʊ]','[sp]')),
dict(id='zbarrow', modules=['m1'], label='[zbɑroʊ]', heard='the name Sbarro said with [zb]', kind='synth', parts=[S('zbˈɑːɹoʊ')], match=tok('[zbɑroʊ]','[zb]')),
dict(id='sbarrow', modules=['m1'], label='[sbɑroʊ]', heard='a synthesized attempt at [sbɑroʊ]. It sounds almost the same as the [sp] clip. This is because [p] after [s] has no aspiration (puff of air), so it sounds like [b]. English speakers who think they say [sb] actually say [sp]', kind='synth', parts=[S('sbˈɑːɹoʊ')], match=tok('[sbɑroʊ]','[sb]')),
dict(id='zbigniew-en', modules=['m1'], label='[zɨˈbɪg.nʲu]', heard='an English speaker\'s repair (a change that makes the name easier to say in English) of the Polish name Zbigniew, with an extra vowel after [z]', kind='synth', parts=[S('zᵻbˈɪɡnjuː')], match=tok('[zɨ’bIg.nʲu]',"[zɨ'bIg.nʲu]",'[zɨˈbɪg.nʲu]')),
dict(id='zbigniew-pl', modules=['m1'], label='Zbigniew (Polish)', heard='the name Zbigniew said by a native Polish speaker, starting with the cluster [zb]', kind='real', parts=[C('Pl-Zbigniew.ogg','Zbigniew')], match=[r"\bZbigniew\b"]),
dict(id='gbagbo-en', modules=['m1'], label='[gə.bɑ.gə.boʊ]', heard='an English speaker\'s repair of the name Gbagbo, with a vowel inserted after each [g]', kind='synth', parts=[S('ɡəbˈɑːɡəboʊ')], match=tok('[gə.bɑ.gə.boʊ]','[ɡə.bɑ.ɡə.boʊ]')),
dict(id='i', modules=['m1','m3'], label='/i/', heard='the IPA reference vowel [i], held on its own. A vowel in an English word can sound a little different', kind='real', parts=[C('Close front unrounded vowel.ogg','[i]')], match=tok('/i/')),
dict(id='y', modules=['m1'], label='/y/', heard='the IPA reference vowel [y], held on its own. The tongue is placed as for [i], and the lips are rounded as for [u]', kind='real', parts=[C('Close front rounded vowel.ogg','[y]')], match=tok('/y/')),
dict(id='u', modules=['m1','m2'], label='/u/', heard='the IPA reference vowel [u], held on its own. A vowel in an English word can sound a little different', kind='real', parts=[C('Close back rounded vowel.ogg','[u]')], match=tok('/u/')),
dict(id='a-back', modules=['m1'], label='/ɑ/', heard='the IPA reference vowel [ɑ], held on its own. A vowel in an English word can sound a little different', kind='real', parts=[C('Open back unrounded vowel.ogg','[ɑ]')], match=tok('/ɑ/')),
dict(id='open-o', modules=['m1'], label='/ɔ/', heard='the IPA reference vowel [ɔ], held on its own. A vowel in an English word can sound a little different', kind='real', parts=[C('Open-mid back rounded vowel.ogg','[ɔ]')], match=tok('/ɔ/')),
dict(id='ae', modules=['m1'], label='/æ/', heard='the IPA reference vowel [æ], held on its own. A vowel in an English word can sound a little different', kind='real', parts=[C('Near-open front unrounded vowel.ogg','[æ]')], match=tok('/æ/')),
dict(id='wedge', modules=['m2'], label='/ʌ/ as in blood', heard='the English word blood, whose vowel is the English /ʌ/', kind='real', parts=[C('En-us-blood.ogg','blood')], match=tok('/ʌ/')),
dict(id='a', modules=['m2'], label='/a/', heard='the IPA reference vowel [a], held on its own. A vowel in an English word can sound a little different', kind='real', parts=[C('Open front unrounded vowel.ogg','[a]')], match=tok('/a/')),
dict(id='i-y', modules=['m1'], label='/i/ then /y/', heard='[i], then [y]. The tongue stays in the same position, and the lips round for [y]', kind='real-joined', parts=[C('Close front unrounded vowel.ogg','[i]'),C('Close front rounded vowel.ogg','[y]')], match=[r"make an /i/"]),
dict(id='tu', modules=['m1'], label='tu (French)', heard='French tu said by a speaker from Paris', kind='real', parts=[C('Fr-tu.ogg','tu')], match=q('tu')),
dict(id='qu', modules=['m1'], label='qù 去 (Mandarin)', heard='Mandarin qù 去 said by a speaker from Beijing', kind='real', parts=[C('Zh-qù.ogg','qù')], match=[r"去", r"\bqù\b"]),
dict(id='caught-cot', modules=['m1'], label='caught – cot', heard='caught, then cot, said by one US speaker who has the cot–caught merger, so both words have the same vowel. Speakers from places like New York City keep the two vowels apart', kind='real-joined', parts=[C('En-us-caught.ogg','caught'),C('En-us-cot.ogg','cot')], match=[r"\bCAUGHT and COT\b", r"\bcaught\s*(?:and|–|-|/|vs\.?)\s*cot\b", r"\bcot\s*(?:and|–|-|/|vs\.?)\s*caught\b"]),
dict(id='aaron-erin', modules=['m1'], label='Aaron – Erin', heard='Aaron, then Erin (one speaker). This speaker says the two first vowels differently. Many Americans say both names the same way', kind='real-joined', parts=[C('LL-Q1860 (eng)-Vealhurl-Aaron.wav','Aaron'),C('LL-Q1860 (eng)-Vealhurl-Erin.wav','Erin')], match=[r"[“\"]?Aaron[”\"]?\s*and\s*[“\"]?Erin[”\"]?"]),
dict(id='boat-bait', modules=['m1'], label='boat – bait', heard='boat, then bait. Both vowels are diphthongs (vowels that glide from one position to another)', kind='real-joined', parts=[C('En-us-boat.ogg','boat'),C('En-us-bait.ogg','bait')], match=[r"[“\"]?boat[”\"]?\s*and\s*[“\"]?bait[”\"]?"]),
# ---------------- Module I · Lecture 03 and 08 · morphology changes sound ----------------
dict(id='certificate', modules=['m1'], label='certificate', heard='certificate /sərˈtɪfɨkɨt/, stress on the second syllable', kind='real', parts=[C('LL-Q1860 (eng)-Vealhurl-certificate.wav','certificate')], match=tok('/sər.ˈtI.fɨ.kɨt/')),
dict(id='certification', modules=['m1'], label='certification', heard='certification /ˌsərtɨfɨˈkeɪʃən/, stress moved to -ca-', kind='real', parts=[C('LL-Q1860 (eng)-Vininn126-certification.wav','certification')], match=tok('/ˌsər.tɨ.fɨ.ˈkeI.ʃən/')),
dict(id='recertification', modules=['m1'], label='recertification', heard='recertification, as an American speaker says it', kind='synth', parts=[S('ɹˌiːsɚɾᵻfᵻkˈeɪʃən')], match=tok('/ˈri.sər.tɨ.fɨ.ˌkeI.ʃən/')),
dict(id='record-nv', modules=['m1'], label='record (noun) – record (verb)', heard='a RECord, then to reCORD', kind='synth', parts=[S('ɐ ɹˈɛkɚd.'),S('tə ɹᵻkˈɔːɹd.')], match=[r"\brecord\b(?=,?\s+(?:and\s+)?invite)"]),
dict(id='invite-nv', modules=['m1'], label='invite (noun) – invite (verb)', heard='an INvite, then to inVITE', kind='synth', parts=[S('ɐn ˈɪnvaɪt.'),S('tʊ ɪnvˈaɪt.')], match=[r"\binvite\b(?=,?\s+(?:and\s+)?entrance|\s*\()", r"[“\"]He did not receive an invite[”\"]\s*/\s*[”“\"]We did not invite him[”\"]"]),
dict(id='entrance-nv', modules=['m1'], label='entrance (noun) – entrance (verb)', heard='an ENtrance (a doorway), then to enTRANCE (to put in a trance)', kind='synth', parts=[S('ɐn ˈɛntɹəns.'),S('tʊ ɛntɹˈæns.')], match=[r"\b[Ee]ntrance\b"]),
dict(id='easy-easily', modules=['m1'], label='easy – easily', heard='easy, then easily', kind='real-joined', parts=[C('En-us-easy.ogg','easy'),C('En-us-easily.ogg','easily')], match=tok("/’i.zi/","/'i.zi/","/ˈi.zi/")+[r"\beasy\s+easily\b"]),
dict(id='easily-ipa', modules=['m1'], label='easily', heard='easily', kind='real', parts=[C('En-us-easily.ogg','easily')], match=tok("/’i.zIl.i/","/'i.zIl.i/")),
dict(id='enough', modules=['m1'], label='enough', heard='enough', kind='real', parts=[C('En-us-enough.ogg','enough')], match=tok("/i.’nəf/","/i.'nəf/")),
dict(id='enoughly', modules=['m1'], label='enoughly', heard='the made-up word enoughly, from the speech error', kind='synth', parts=[S('ɪnˈʌfli')], match=tok("/i.’nəf.li/","/i.'nəf.li/")+q('enoughly')),
dict(id='inavily', modules=['m1'], label='/inəvɪli/', heard='the scrambled sound string the speaker did NOT say', kind='synth', parts=[S('ˈiːnəvɪli')], match=tok('/inəvɪli/')),
dict(id='easy-enoughly', modules=['m1'], label='He did that easy enoughly.', heard='the speech error, then the intended He did that easily enough.', kind='synth', parts=[S(None,'He did that easy enoughly.'),S(None,'He did that easily enough.')], match=[r"easy enoughly"]),
dict(id='knife-knives', modules=['m1'], label='knife – knives', heard='knife, then knives (the [f] becomes [v])', kind='real-joined', parts=[C('En-us-knife.ogg','knife'),C('En-us-knives.ogg','knives')], match=[r"\bknife(?:\s*\(n\))?\s*(?:-|–|—|→)\s*knives\b", r"[“\"]knives[”\"]"]),
dict(id='knife-knifes', modules=['m1'], label='knife – knifes – knifed', heard='knife, then knifes (made from the noun as a verb), then knifed. The verb keeps [f]', kind='real-joined', parts=[C('En-us-knife.ogg','knife'),S('nˈaɪfs'),C('LL-Q1860 (eng)-Vealhurl-knifed.wav','knifed')], kind_note='knife and knifed are human recordings, and knifes is synthesized because no open recording was found', match=[r"\bknife(?:\s*\(v\))?\s*(?:-|–|—|→)\s*knifes\b", r"[“\"]Knifes", r"\bknife(?:\s*\(v\))?\s*(?:-|–|—|→)\s*knifed\b"]),
dict(id='fork-forks', modules=['m1'], label='fork – forks', heard='fork, then forks', kind='real-joined', parts=[C('En-us-fork.ogg','fork'),S('fˈɔːɹks')], kind_note='fork is a human recording, and forks is synthesized because no open recording was found', match=[r"one fork\s*(?:-|–|—)\s*two forks"]),
dict(id='mouse-mice', modules=['m1'], label='mouse – mice', heard='mouse, then mice', kind='real-joined', parts=[C('En-us-mouse.ogg','mouse'),C('LL-Q1860 (eng)-Vealhurl-mice.wav','mice')], match=[r"one mouse\s*(?:-|–|—)\s*a lot of mice", r"\bmouse\s*(?:-|–|—|→)\s*mice\b"]),
dict(id='walk-walks', modules=['m1'], label='walk – walks – walked', heard='walk, walks, walked', kind='real-joined', parts=[C('En-us-walk.ogg','walk'),C('En-us-walks.ogg','walks'),C('En-us-walked.ogg','walked')], match=[r"I walk\s*(?:-|–|—)\s*she walks", r"I walk\s*(?:-|–|—)\s*yesterday I walked"]),
dict(id='run-runs', modules=['m1'], label='run – runs', heard='run, then runs', kind='real-joined', parts=[C('En-us-run.ogg','run'),C('En-us-runs.ogg','runs')], match=[r"you run\s*(?:-|–|—)\s*he runs"]),
dict(id='sing-sang', modules=['m1'], label='sings – sang', heard='sings, then sang', kind='real-joined', parts=[C('En-us-sings.ogg','sings'),C('En-us-sang.ogg','sang')], match=[r"she sings\s*(?:-|–|—)\s*in the past,? she sang"]),
dict(id='close-z', modules=['m1'], label='[kloʊz]', heard='close said with a final [z] (the verb, as in close the door), which is the slip in It\'s pretty [kloʊz] to here', kind='synth', parts=[S('klˈoʊz')], match=tok('[kloʊz]')),
# ---------------- Module I · Lectures 07–08 · speech errors (all synthesized) ----------------
dict(id='err-gish-frotto', modules=['m1'], label='fish grotto → gish frotto', heard='fish grotto, then gish frotto. The notes give gish frotto as what would happen if whole clusters always moved together, which is not what speakers did', kind='synth', parts=[S('fˈɪʃ ɡɹˈɑːɾoʊ.'),S('ɡˈɪʃ fɹˈɑːɾoʊ.')], match=[r"\bgish frotto\b", r"\bfish grotto\b"]),
dict(id='err-frish-gotto', modules=['m1'], label='frish gotto', heard='frish gotto, the slip Fromkin reported. Only the [r] leaves the [gr] cluster and joins the [f]', kind='synth', parts=[S('fɹˈɪʃ ɡˈɑːɾoʊ.')], match=[r"\bfrish gotto\b"]),
dict(id='err-clesh', modules=['m1'], label='fresh clear water → clesh freer water', heard='fresh clear water, then clesh freer water. The notes give clesh freer water as what would happen if whole clusters always moved together', kind='synth', parts=[S(None,'fresh clear water.'),S('klˈɛʃ fɹˈɪɹ wˈɔːɾɚ.')], match=[r"\bclesh freer water\b", r"\bfresh clear water\b"]),
dict(id='err-flesh', modules=['m1'], label='flesh queer water', heard='flesh queer water, the slip Fromkin reported. The [r] and [l] trade places while [f] and [k] stay where they were', kind='synth', parts=[S(None,'flesh queer water.')], match=[r"\bflesh queer water\b"]),
dict(id='err-wing', modules=['m1'], label='with this ring I do wed → with this wing I do red', heard='intended, then the slip', kind='synth', parts=[S(None,'With this ring I do wed.'),S(None,'With this wing I do red.')], match=[r"with this wing I do red", r"with this ring I do wed"]),
dict(id='err-challe', modules=['m1'], label='Chomsky and Halle → Chomsky and Challe', heard='intended, then the slip, where the [tʃ] of Chomsky is copied onto Halle', kind='synth', parts=[S(None,'Chomsky and Halle.'),S('tʃˈɑːmski ænd tʃˈæli.')], match=[r"Chomsky and Challe", r"Chomsky and Halle"]),
dict(id='err-reek', modules=['m1'], label='week long race → reek long race', heard='intended, then the slip', kind='synth', parts=[S(None,'a week long race.'),S(None,'a reek long race.')], match=[r"reek long race", r"week long race"]),
dict(id='err-teep', modules=['m1'], label='keep a tape → teep a cape', heard='intended, then the slip', kind='synth', parts=[S(None,'keep a tape.'),S('tˈiːp ɐ kˈeɪp.')], match=[r"teep a cape", r"keep a tape"]),
dict(id='err-plit', modules=['m1'], label='split pea soup → plit spea soup', heard='intended, then the slip, where the [s] moves', kind='synth', parts=[S(None,'split pea soup.'),S('plˈɪt spˈiː sˈuːp.')], match=[r"plit spea soup", r"split pea soup"]),
dict(id='err-heat-seaters', modules=['m1'], label='seat heaters → heat seaters', heard='intended, then the slip', kind='synth', parts=[S(None,'seat heaters.'),S(None,'heat seaters.')], match=[r"heat seaters", r"seat heaters"]),
dict(id='err-fowel', modules=['m1'], label='following vowel → vollowing fowel', heard='intended, then the slip', kind='synth', parts=[S(None,'following vowel.'),S('vˈɑːloʊɪŋ fˈaʊəl.')], match=[r"vollowing fowel", r"following vowel"]),
dict(id='err-plath', modules=['m1'], label='speech-language pathology → speech plath… speech plang', heard='intended, then the slips', kind='synth', parts=[S(None,'speech-language pathology.'),S('spˈiːtʃ plˈæθ… spˈiːtʃ plˈæŋ.')], match=[r"speech plath\.*\s*speech plang"]),
dict(id='err-kitchen', modules=['m1'], label='chicken → kitchen', heard='chicken, then kitchen (two US recordings). The [tʃ] and [k] swap places', kind='real-joined', parts=[C('En-us-chicken.ogg','chicken'),C('En-us-kitchen.ogg','kitchen')], match=[r"He cooked his kitchen"]),
dict(id='frumious', modules=['m1'], label='[fjumijəs] and [fjuriŋ]', heard='the two blends [fjumijəs] and [fjuriŋ], then the source words furious [fjurijəs] and fuming [fjumiŋ], then Lewis Carroll\'s frumious', kind='synth', parts=[S('fjˈuːmiːjəs.'),S('fjˈʊɹɪŋ.'),S('fjˈʊɹiːjəs.'),S('fjˈuːmɪŋ.'),S('fɹˈuːmiəs.')], match=tok('[fjumijəs]','[fjuriŋ]','[fjurijəs]','[fjumiŋ]')+[r"\bfrumious\b"]),
dict(id='fuming-furious', modules=['m1'], label='fuming – furious', heard='fuming, then furious', kind='real-joined', parts=[S('fjˈuːmɪŋ'),C('En-us-furious.ogg','furious')], kind_note='furious is a human recording, and fuming is synthesized because no open recording was found', match=[r"[“\"]fuming[”\"]\s*(?:and|or|,)\s*[“\"]furious[”\"]", r"[“\"]furious[”\"]\s*(?:and|or|,)\s*[“\"]fuming[”\"]"]),
dict(id='err-throfly', modules=['m1'], label='thoroughly → throfly', heard='intended, then the slip', kind='synth', parts=[S(None,'thoroughly.'),S('θɹˈɑːfli.')], match=[r"\bthrofly\b"]),
dict(id='err-arriving', modules=['m1'], label='arising → arriving', heard='intended, then the slip', kind='synth', parts=[S(None,'arising.'),S(None,'arriving.')], match=[r"arising\s*(?:-->|→|->)\s*[“\"]?arriving"]),
dict(id='err-congenial', modules=['m1'], label='congenital → congenial', heard='congenital (a human recording), then congenial (synthesized)', kind='real-joined', parts=[C('LL-Q1860 (eng)-Vealhurl-congenital.wav','congenital'),S('kəndʒˈiːniəl')], kind_note='congenital is a human recording, and congenial is synthesized because no open recording was found', match=[r"a congenial heart defect", r"[“\"]congenital[,”\"]+\s*(?:and|or)?\s*[“\"]?congenial"]),
dict(id='err-intensive', modules=['m1'], label='for all intents and purposes → for all intensive purposes', heard='intended, then the misheard version', kind='synth', parts=[S(None,'For all intents and purposes.'),S(None,'For all intensive purposes.')], match=[r"[Ff]or all intensive purposes"]),
dict(id='err-mondegreen', modules=['m1'], label='laid him on the green → Lady Mondegreen', heard='the original line, then the mishearing', kind='synth', parts=[S(None,'And laid him on the green.'),S(None,'And Lady Mondegreen.')], match=[r"Lady Mondegreen", r"laid him on the green"]),
dict(id='err-candy', modules=['m1'], label='The good candy came anyways → The good can decay many ways', heard='both readings of the same sound string', kind='synth', parts=[S(None,'The good candy came anyways.'),S(None,'The good can decay many ways.')], match=[r"The good can decay many ways", r"The good candy came anyways"]),
dict(id='err-suv', modules=['m1'], label='Law and Order: SVU → Law and Order: SUV', heard='intended, then the slip', kind='synth', parts=[S(None,'Law and Order: S V U.'),S(None,'Law and Order: S U V.')], match=[r"Law and Order:? SUV"]),
dict(id='err-delrey', modules=['m1'], label='Lana del Rey → Marina del Rey', heard='intended, then the slip', kind='synth', parts=[S(None,'Lana del Rey.'),S(None,'Marina del Rey.')], match=[r"Lana del Rey\s*(?:-->|→|->)\s*[“\"]?Marina del Rey"]),
# ---------------- Module II · speech perception notes ----------------
dict(id='ba-da-ga', modules=['m2'], label='/ba/ /da/ /ga/', heard='Peter Ladefoged saying ba, da, ga, reused from Module II', kind='site', site='human-cv-bdg', match=[r"/ba/\s*,?\s*/da/\s*,?\s*(?:and|or)?\s*/ga/", r"/b/\s*,\s*/d/\s*,?\s*(?:and|or)\s*/[gɡ]/"]),
dict(id='ba', modules=['m2'], label='/ba/', heard='Peter Ladefoged saying [ba], reused from Module II', kind='site', site='human-cv-ba', match=tok('/ba/','[ba]')),
dict(id='da', modules=['m2'], label='/da/', heard='Peter Ladefoged saying [da], reused from Module II', kind='site', site='human-cv-da', match=tok('/da/','[da]')),
dict(id='ga', modules=['m2'], label='/ga/', heard='Peter Ladefoged saying [ɡa], reused from Module II', kind='site', site='human-cv-ga', match=tok('/ga/','[ga]','/ɡa/','[ɡa]')),
dict(id='pa', modules=['m2'], label='/pa/', heard='Peter Ladefoged saying [pa], reused from Module II', kind='site', site='human-cv-pa', match=tok('/pa/','[pa]')),
dict(id='ma', modules=['m2'], label='/ma/', heard="[ma] cut from a Tagalog speaker's recording, reused from Module II", kind='site', site='nasal_cv_ma', match=tok('/ma/','[ma]')),
dict(id='na', modules=['m2'], label='/na/', heard="[na] cut from a Tagalog speaker's recording, reused from Module II", kind='site', site='nasal_cv_na', match=tok('/na/','[na]')),
dict(id='nga', modules=['m2'], label='/ŋa/', heard="[ŋa] cut from a Tagalog speaker's recording, reused from Module II", kind='site', site='nasal_cv_nga', match=tok('/ŋa/','[ŋa]')),
dict(id='ta-dental', modules=['m2'], label='[t̪a] dental (Hindi)', heard="a native Hindi speaker's dental [t̪a], reused from Module II", kind='site', site='hindi-native-dental-cv', match=tok('[t̪a]','/t̪a/')),
dict(id='ta-retroflex', modules=['m2'], label='[ʈa] retroflex (Hindi)', heard="a native Hindi speaker's retroflex [ʈa], reused from Module II", kind='site', site='hindi-native-retroflex-cv', match=tok('[ʈa]','/ʈa/')),
dict(id='ka', modules=['m2'], label='/ka/', heard='[ka] then [aka]', kind='real', parts=[C('Voiceless velar plosive.ogg','[ka aka]')], match=tok('/ka/')),
dict(id='ta', modules=['m2'], label='/ta/', heard='[ta] then [ata]', kind='real', parts=[C('Voiceless alveolar plosive.ogg','[ta ata]')], match=tok('/ta/','[ta]')),
dict(id='plug-blood-blush', modules=['m2'], label='plug · blood · blush', heard='plug, blood, blush', kind='real-joined', parts=[S('plˈʌɡ'),C('En-us-blood.ogg','blood'),S('blˈʌʃ')], kind_note='blood is a human recording, and plug and blush are synthesized', match=[r"\bplug\s*,\s*blood\s*,?\s*(?:and)?\s*blush\b", r"\bplug/blood/blush\b"]),
dict(id='lug', modules=['m2'], label='/lʌg/', heard='the ending heard after the ambiguous /b/–/p/ sound', kind='synth', parts=[S('lˈʌɡ')], match=tok('/lʌg/','/lʌɡ/')),
dict(id='pretty-baby', modules=['m2'], label='/prɪ/ /ti/ (pretty)', heard='Pretty baby (synthesized reading), reused from Module II', kind='site', site='pretty-baby', match=tok('/prɪ/','/prI/','/ti/')),
dict(id='bear-pear', modules=['m2'], label='bear – pear', heard='bear, then pear (one US speaker)', kind='real-joined', parts=[C('En-us-bear.ogg','bear'),C('En-us-pear.ogg','pear')], match=[r"\bbear\s*(?:-|–|—|/|and|or)\s*pear\b"]),
dict(id='illegal-clusters', modules=['m2'], label='/tʃk/ /vm/ /db/', heard='the clusters inside the made-up strings [itʃki], [ivmi] and [idbi]', kind='synth', parts=[S('ˈiːtʃki.'),S('ˈiːvmi.'),S('ˈiːdbi.')], match=tok('/tʃk/','/vm/','/db/')),
# ---------------- Module III · reading and the past tense ----------------
dict(id='vonth', modules=['m3'], label='VONTH', heard='vonth read two ways, like the start of von and like month', kind='synth', parts=[S('vˈɑːnθ.'),S('vˈʌnθ.')], match=[r"\bVONTH\b"]),
dict(id='phange', modules=['m3'], label='PHANGE', heard='phange read two ways, like change and like flange', kind='synth', parts=[S('fˈeɪndʒ.'),S('fˈændʒ.')], match=[r"\bPHANGE\b"]),
dict(id='stread', modules=['m3'], label='STREAD: /strɛd/ and /strid/', heard='stread read like bread, then like bead', kind='synth', parts=[S('stɹˈɛd.'),S('stɹˈiːd.')], match=[r"\bSTREAD\b"]+tok('/strɛd/','/strid/')),
dict(id='sough', modules=['m3'], label='SOUGH', heard='sough read like tough, then like bough (it is a real but rare word)', kind='synth', parts=[S('sˈʌf.'),S('sˈaʊ.')], match=[r"\bSOUGH\b"]),
dict(id='eigh-ei', modules=['m3'], label='/eɪ/ as in weigh', heard='weigh', kind='real', parts=[C('En-us-weigh.ogg','weigh')], match=tok('/eI/','/eɪ/')),
dict(id='eigh-ai', modules=['m3'], label='/aɪ/ as in height', heard='height', kind='real', parts=[C('En-us-height.ogg','height')], match=tok('/aI/','/aɪ/')),
dict(id='ough-o', modules=['m3'], label='/ɔ/ as in thought', heard='the IPA reference vowel [ɔ], then the word thought. This speaker has the cot–caught merger, so the vowel in this recording of thought is closer to [ɑ]', kind='real-joined', parts=[C('Open-mid back rounded vowel.ogg','[ɔ]'),C('En-us-thought.ogg','thought')], match=tok('/ɔ/')),
dict(id='ough-uf', modules=['m3'], label='/әf/ as in tough', heard='tough', kind='real', parts=[C('En-us-tough.ogg','tough')], match=tok('/әf/','/əf/','/ʌf/')),
dict(id='ough-ou', modules=['m3'], label='/oʊ/ as in dough', heard='dough', kind='real', parts=[C('En-us-dough.ogg','dough')], match=tok('/oʊ/')),
dict(id='ough-au', modules=['m3'], label='/aʊ/ as in bough', heard='bough', kind='real', parts=[C('En-us-bough.ogg','bough')], match=tok('/aʊ/')),
dict(id='ough-u', modules=['m3'], label='/u/ as in through', heard='through', kind='real', parts=[C('En-us-through.ogg','through')], match=tok('/u/')),
dict(id='ough-all', modules=['m3'], label='-OUGH and -EIGH words', heard='thought, tough, dough, bough, through, then weigh, height', kind='real-joined', parts=[C('En-us-thought.ogg','thought'),C('En-us-tough.ogg','tough'),C('En-us-dough.ogg','dough'),C('En-us-bough.ogg','bough'),C('En-us-through.ogg','through'),C('En-us-weigh.ogg','weigh'),C('En-us-height.ogg','height')], match=[r"-OUGH\b"]),
dict(id='show-showed', modules=['m3'], label='show – showed', heard='show, then showed, where -ed is [d]', kind='real-joined', parts=[C('En-us-show.ogg','show'),C('LL-Q1860 (eng)-Grendelkhan-showed.wav','showed')], match=pair('show','showed')),
dict(id='bake-baked', modules=['m3'], label='bake – baked', heard='bake (human recording), then baked (synthesized), where -ed is [t]', kind='real-joined', parts=[C('En-us-bake.ogg','bake'),S('bˈeɪkt')], kind_note='bake is a human recording, and baked is synthesized because no open recording was found', match=pair('bake','baked')),
dict(id='wade-waded', modules=['m3'], label='wade – waded', heard='wade (human recording), then waded (synthesized), where -ed is [ɪd]', kind='real-joined', parts=[C('En-us-wade.ogg','wade'),S('wˈeɪdᵻd')], kind_note='wade is a human recording, and waded is synthesized because no open recording was found', match=pair('wade','waded')),
dict(id='go-went', modules=['m3'], label='go – went', heard='go, then went', kind='real-joined', parts=[C('En-us-go.ogg','go'),C('En-us-went.ogg','went')], match=pair('go','went')),
dict(id='take-took', modules=['m3'], label='take – took', heard='take, then took', kind='real-joined', parts=[C('En-us-take.ogg','take'),C('En-us-took.ogg','took')], match=pair('take','took')),
dict(id='eat-ate', modules=['m3'], label='eat – ate', heard='eat, then ate', kind='real-joined', parts=[C('En-us-eat.ogg','eat'),C('En-us-ate.ogg','ate')], match=pair('eat','ate')),
dict(id='sleep-slept', modules=['m3'], label='sleep – slept', heard='sleep, then slept', kind='real-joined', parts=[C('En-us-sleep.ogg','sleep'),C('En-us-slept.ogg','slept')], match=pair('sleep','slept')),
dict(id='run-ran', modules=['m3'], label='run – ran', heard='run, then ran', kind='real-joined', parts=[C('En-us-run.ogg','run'),C('En-us-ran.ogg','ran')], match=pair('run','ran')),
dict(id='runned', modules=['m3'], label='runned', heard='runned, a past tense a child makes by adding the regular -ed', kind='synth', parts=[S('ɹˈʌnd')], match=[r"\brunned\b"]),
dict(id='give-take-have-go', modules=['m3'], label='GIVE, TAKE, HAVE, GO', heard='give, take, have, go', kind='real-joined', parts=[C('En-us-give.ogg','give'),C('En-us-take.ogg','take'),C('En-us-have.ogg','have'),C('En-us-go.ogg','go')], match=[r"GIVE,\s*TAKE,\s*HAVE,\s*GO"]),
dict(id='wug', modules=['m3'], label='wug – wugs', heard='the made-up noun wug, then its plural wugs ([z])', kind='synth', parts=[S('wˈʌɡ.'),S('wˈʌɡz.')], match=[r"[“\"]wug[”\"]", r"\bwugs\b"]),
dict(id='wug-wugged', modules=['m3'], label='wug – wugged', heard='wug, then wugged ([d])', kind='synth', parts=[S('wˈʌɡ.'),S('wˈʌɡd.')], match=[r"\bwug\s*(?:-|–|—|→|\s)\s*wugged\b"]),
dict(id='blick-blicked', modules=['m3'], label='blick – blicked', heard='blick, then blicked ([t])', kind='synth', parts=[S('blˈɪk.'),S('blˈɪkt.')], match=[r"\bblick\s*(?:-|–|—|→|\s)\s*blicked\b"]),
dict(id='trog-trogged', modules=['m3'], label='trog – trogged', heard='trog, then trogged ([d])', kind='synth', parts=[S('tɹˈɑːɡ.'),S('tɹˈɑːɡd.')], match=pair('trog','trogged')),
dict(id='wumble-wumbled', modules=['m3'], label='wumble – wumbled', heard='wumble, then wumbled ([d])', kind='synth', parts=[S('wˈʌmbəl.'),S('wˈʌmbəld.')], match=pair('wumble','wumbled')),
]

# ---------------- Added after scanning the notes (not only the slides) ----------------
def SL(text, lang, voice): return {'synth': None, 'text': text, 'lang': lang, 'voice': voice}
ITEMS += [
dict(id='peer-beer', modules=['m1'], label='peer – beer', heard='peer, then beer (one US speaker)', kind='real-joined', parts=[C('En-us-peer.ogg','peer'),C('En-us-beer.ogg','beer')], match=[r"[“\"]peer[”\"]", r"[“\"]beer[”\"]"]),
dict(id='pou-boue', modules=['m1'], label='pou – boue (French)', heard='un pou, then la boue, said by a speaker from Paris. French [p] has no puff of air and French [b] is voiced during the closure', kind='real-joined', parts=[C('Fr-pou.ogg','un pou'),C('Fr-boue.ogg','la boue')], match=[r"[“\"]pou[”\"]", r"[“\"]boue[”\"]"]),
dict(id='comment-tu', modules=['m1'], label='Comment tu t’appelles ?', heard='the French sentence, read with French pronunciation rules', kind='synth', parts=[SL("Comment tu t'appelles ?", 'fr-fr', 'ff_siwis')], match=[r"Comment tu t[’']appelles ?\?"]),
dict(id='nl-gitaar', modules=['m2'], label='gitaar (Dutch)', heard='Dutch gitaar (guitar), native speaker', kind='real', parts=[C('Nl-gitaar.ogg','gitaar')], match=[r"\bgitaar\b"]),
dict(id='nl-tijger', modules=['m2'], label='tijger (Dutch)', heard='Dutch tijger (tiger), native speaker', kind='real', parts=[C('Nl-tijger.ogg','tijger')], match=[r"\btijger\b"]),
dict(id='nl-domein', modules=['m2'], label='domein (Dutch)', heard='Dutch domein (domain), native speaker', kind='real', parts=[C('Nl-domein.ogg','domein')], match=[r"\bdomein\b"]),
dict(id='nl-herstel', modules=['m2'], label='herstel (Dutch)', heard='Dutch herstel (recovery), native speaker', kind='real', parts=[C('Nl-herstel.ogg','herstel')], match=[r"\bherstel\b"]),
dict(id='fr-auto', modules=['m2'], label='auto (French)', heard='French auto (synthesized reading), reused from Module II', kind='site', site='french-auto', match=[r"\bauto\b(?=\*?\*?,? (?:\*\*)?rivi)", r"French \*?\*?auto\b"]),
dict(id='fr-riviere', modules=['m2'], label='rivière (French)', heard='French rivière (synthesized reading), reused from Module II', kind='site', site='french-riviere', match=[r"\brivière\b"]),
dict(id='fr-bicyclette', modules=['m2'], label='bicyclette (French)', heard='French bicyclette (synthesized reading), reused from Module II', kind='site', site='french-bicyclette', match=[r"\bbicyclette\b"]),
dict(id='fr-voiture', modules=['m2'], label='voiture (French)', heard='French voiture (synthesized reading), reused from Module II', kind='site', site='french-voiture', match=[r"\bvoiture\b"]),
dict(id='keep-kept', modules=['m3'], label='keep – kept', heard='keep, then kept', kind='real-joined', parts=[C('En-us-keep.ogg','keep'),C('En-us-kept.ogg','kept')], match=[r"\bkeep\s*(?:and|–|-|→)\s*kept\b", r"\bKEEP\s*(?:and|–|-|→)\s*KEPT\b"]),
]
_CAPS_REAL = 'WORK WORD PINT MINT HAVE GAVE PARADIGM COLONEL PEAR BEAR WEAR DOLL TOLL ROLL WEAK STEAK TOOK TAKE SOUR SHOE POUR ONE LATE KNOWN DOWN GIVE DUST DEAF COOK BOOK CHOIR ACHE RAN SOOT SEW SAID GONE FLOOD BROAD WEPT WEEP WALK TOUR MAIL MATE MADE'.split()
_CAPS_SYNTH = {'SPOOK': 'spˈuːk', 'POLL': 'pˈoʊl', 'HOUSEBOAT': 'hˈaʊsboʊt', 'DOGHOUSE': 'dˈɔːɡhaʊs'}
_CAPS_NONWORD = {'GLORP': 'ɡlˈɔːɹp', 'SPLING': 'splˈɪŋ', 'JONK': 'dʒˈɑːŋk', 'FEESH': 'fˈiːʃ', 'QUISP': 'kwˈɪsp',
                 'MEMBLED': 'mˈɛmbəld', 'TOUREDER': 'tˈʊɹɚdɚ'}
for w in _CAPS_REAL:
    guard = {'ONE': r"(?<!PLoS )"}.get(w, '')
    tail = ''
    ITEMS.append(dict(id='w-' + w.lower(), modules=['m3'], label=w, heard=w.lower(), kind='real', parts=[C(f'En-us-{w.lower()}.ogg', w.lower())], match=[rf"{guard}\b{w}\b{tail}"]))
for w, ph in _CAPS_SYNTH.items():
    ITEMS.append(dict(id='w-' + w.lower(), modules=['m3'], label=w, heard=w.lower() + ' (no open human recording was found)', kind='synth', parts=[S(ph)], match=[rf"\b{w}\b"]))
for w, ph in _CAPS_NONWORD.items():
    ITEMS.append(dict(id='w-' + w.lower(), modules=['m3'], label=w, heard=f'the made-up word {w.lower()}, read with ordinary English spelling rules', kind='synth', parts=[S(ph)], match=[rf"\b{w}\b"]))
for it in ITEMS:
    if it['id'] == 'runned':
        it['match'] = it['match'] + [r"\bRUNNED\b"]
def SP(ph, lang, voice): return {'synth': ph, 'text': None, 'lang': lang, 'voice': voice}
ITEMS += [
dict(id='ja-korokke', modules=['m2'], label='korokke コロッケ (Japanese)', heard='Japanese korokke (croquette), synthesized with a Japanese voice', kind='synth', parts=[SP('koɾokke', 'ja', 'jf_alpha')], match=[r"コロッケ", r"\bkorokke\b"]),
dict(id='ja-monoreru', modules=['m2'], label='monorēru モノレール (Japanese)', heard='Japanese monorēru (monorail), synthesized with a Japanese voice', kind='synth', parts=[SP('monoɾeːɾɯ', 'ja', 'jf_alpha')], match=[r"モノレール", r"\bmonoreru\b"]),
]
ITEMS += [dict(id='hindi-pair', modules=['m2'], label='[t̪a] – [ʈa] dental and retroflex (Hindi)', heard='a native Hindi speaker alternating dental [t̪a] and retroflex [ʈa], reused from Module II', kind='site', site='hindi-native-cv-comparison', match=[r"\b[Dd]ental (?:and|or|versus) retroflex\b"])]
ITEMS += [
dict(id='writer-rider', modules=['m1'], label='writer – rider', heard='writer, then rider (two US speakers). In American English both have a flap (a quick tap of the tongue, [ɾ]) in the middle, and the vowel before it is longer in rider', kind='real-joined', parts=[C('En-us-writer.ogg','writer'),C('En-us-rider.ogg','rider')], match=[r"[“\"]writer[”\"]\s*and\s*[“\"]rider[”\"]"]),
dict(id='sore-back', modules=['m1'], label='A sore back is a real pain', heard='the spectrogram sentence, read aloud', kind='synth', parts=[S(None,'A sore back is a real pain.')], match=[r"A sore back is a real pain"]),
]
ITEMS += [
dict(id='pou', modules=['m1'], label='[p] in French pou', heard='un pou, said by a speaker from Paris. French [p] has no aspiration (puff of air)', kind='real', parts=[C('Fr-pou.ogg','un pou')], match=[r"\[p\](?=\s+(?:for|in|as in)\s+[“\"]pou)"]),
dict(id='boue', modules=['m1'], label='[b] in French boue', heard='la boue, said by a speaker from Paris. French [b] is voiced all through the closure', kind='real', parts=[C('Fr-boue.ogg','la boue')], match=[r"\[b\](?=\s+(?:for|in|as in)\s+[“\"]boue)"]),
]
