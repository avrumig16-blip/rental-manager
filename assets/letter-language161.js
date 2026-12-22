/* Explicit PDF language; communication preferences and saved calculation values stay separate. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MR4ULetterLanguage161=factory()})(typeof window==='object'?window:globalThis,function(){'use strict';const names={nl:'Dutch (Nederlands)',fr:'French (Français)',en:'English'},closing={nl:'Met vriendelijke groet,',fr:'Veuillez agréer mes salutations distinguées,',en:'Yours sincerely,'};function resolve(choice,tenantLanguage){return names[choice]?choice:names[tenantLanguage]?tenantLanguage:'en'}
function signature(value,language){return String(value||'').split(/\r?\n/).map(line=>/^(?:kind regards|best wishes|best regards|yours sincerely|met vriendelijke groet(?:en)?|bien cordialement|cordialement|veuillez agréer mes salutations distinguées)[,.!]?$/i.test(line.trim())?closing[resolve(language)]:line).join('\n').trim()}
return {names,resolve,signature};
});
