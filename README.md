# tricount-discord-helper

Générer clé privée (à garder en local sur le bot)
`openssl genrsa -out private_key.pem 2048`

Générer clé publique (pour envoyer à l'API)
`openssl rsa -in private_key.pem -pubout -out public_key.pem`

Remplir le .env : 

```
PUB_KEY=$(awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' public_key.pem)
echo "RSA_PUBLIC_KEY=\"$PUB_KEY\"" >> .env
PRIV_KEY=$(awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' private_key.pem)
echo "RSA_PRIVATE_KEY=\"$PRIV_KEY\"" >> .env
```

