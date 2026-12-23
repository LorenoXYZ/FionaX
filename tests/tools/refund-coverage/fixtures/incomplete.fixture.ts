export const incompleteCsv = `type,id,payment_id,amount,asset,return_destination,network
payment,p1,,100,USD:issuer-X,dest-X,testnet
refund,r1,missing,20,USD:issuer-X,dest-X,testnet
refund,r2,p1,110,USD:issuer-X,dest-X,testnet`;
