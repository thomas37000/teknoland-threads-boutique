# Gérer les disquaires

Dans **Admin → Disquaires**, les données viennent de la table Airtable **Distributeurs**, vue **Grid view**. Actualiser recharge la liste ; la recherche porte sur tous les champs.

La liste affiche **France** par défaut. Les filtres **Pays** et **Physique / numérique** se combinent avec la recherche. Un disquaire mixte apparaît dans les deux types. **Réinitialiser les filtres** affiche tous les pays et tous les types, et efface la recherche. Les choix sont conservés dans l’adresse pendant la navigation.

- **Ajouter un disquaire** : renseigner le nom obligatoire et les autres champs, puis Enregistrer.
- **Modifier** : le crayon ouvre tous les champs. Seuls les champs réellement changés sont envoyés à Airtable, pour préserver les autres valeurs.
- **Supprimer** : la poubelle ouvre une confirmation. La suppression est définitive dans Airtable.
- Les champs calculés, formules et regroupements sont affichés mais ne peuvent pas être écrits directement, même par un admin. Modifier les champs sources dans Airtable pour changer leur résultat.
- Les sélections utilisent les choix déjà définis dans Airtable. Les champs complexes (pièces jointes, collaborateurs, liens) utilisent leur représentation JSON Airtable. Les liens attendent des identifiants d’enregistrements ; les pièces jointes attendent un tableau d’objets avec URL.

La fonction `manage-disquaires` vérifie la session et le rôle admin avant toute lecture ou écriture. Elle récupère les définitions des champs depuis l’API de métadonnées Airtable. Le jeton existant doit autoriser la lecture du schéma et la lecture/écriture des enregistrements de cette base. Les erreurs Airtable sont affichées, sans exposer le jeton.

Les champs privés de l’administration ne deviennent pas publics. La fonction publique `disquaires` garde sa liste explicite de champs autorisés.

## Tests et maintenance

Lancer `bun run cy:run:component --spec cypress/component/DisquairesManagement.cy.tsx`.
Les tests simulent Airtable : recherche, ajout, modification limitée aux champs changés, champs calculés en lecture seule et confirmation de suppression. Ils ne modifient aucune vraie donnée.

Pour ajouter un cas, compléter les définitions `fields` et les données simulées dans le test, puis vérifier la requête interceptée. Pour tester un nouveau type Airtable, adapter `DisquaireFields.tsx` et la validation de `manage-disquaires`, sans autoriser les champs calculés.