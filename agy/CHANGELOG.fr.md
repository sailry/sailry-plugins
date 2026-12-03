# Changes

## 0.1.6

- Le modèle peut demander les outils proposés par l’application même lorsque ses outils intégrés sont désactivés.

## 0.1.5

- Un appel d’outil mal formé est réparé si possible ou redemandé jusqu’à deux fois dans la même session avant l’échec de la réponse.

## 0.1.4

- Un processus agy traite jusqu’à huit requêtes à la fois, chaque conversation dans sa propre session agy ; les délégations parallèles supplémentaires attendent au lieu d’échouer.

## 0.1.3

- Reprend la session agy après un redémarrage et la compacte avec /compact lorsqu’il est proposé ; la compaction suit la fenêtre de contexte du modèle.

## 0.1.2

- Les variantes xhigh disponibles figurent parmi les niveaux de raisonnement de leur modèle.

## 0.1.1

- Demander d'accepter le risque pour le compte avant d'ajouter le canal

## 0.1.0

- Utiliser les modèles Antigravity via la CLI agy installée et connectée
