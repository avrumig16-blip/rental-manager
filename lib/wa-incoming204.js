'use strict';
// Future gateway adapter boundary. No inbound message is trusted, imported or marked as read today.
const notice='WhatsApp replies are not currently supported within ManageRent4U.';
function enabled(){return false}
async function receive(){return {ignored:true,reason:'whatsapp_incoming_not_enabled',notice}}
module.exports={enabled,receive,notice};
