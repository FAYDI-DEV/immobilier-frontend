//Fonctions de validation utilisees dans les formulaires

//Email valide (ex. nom@domaine.ca)
export function estEmailValide(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

//Telephone : chiffres, espaces, +, -, ( ), au moins 10 caracteres
export function estTelephoneValide(telephone) {
    return /^[0-9+\-\s().]{10,20}$/.test(telephone)
}

//Image : jpg, png, webp ou gif, 5 Mo maximum (comme multer dans l'API)
//Renvoie un message d'erreur ou '' si tout est correct
export function verifierImage(fichier) {
    const typesAcceptes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!typesAcceptes.includes(fichier.type)) return "Seules les images jpg, png, webp ou gif sont acceptées"
    if (fichier.size > 5 * 1024 * 1024) return "L'image doit faire 5 Mo maximum"
    return ''
}

//Erreurs de l'API (express-validator) : { champ: message }
export function erreursApi(err) {
    const champs = {}
    const liste = err.response?.data?.errors || []
    liste.forEach((e) => {
        champs[e.path] = e.msg
    })
    return champs
}

//Message general de l'API
export function messageApi(err, defaut) {
    return err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || defaut
}
