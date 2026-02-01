from rest_framework import viewsets, status, mixins
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import action
from rest_framework_simplejwt.views import TokenObtainPairView
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model

from .models import (
    Category,
    Product,
    Cart,
    CartItem,
    Address,
    Order,
    OrderItem,
    Payment,
)
from .serializers import (
    RegisterSerializer,
    CategorySerializer,
    ProductSerializer,
    CartSerializer,
    CartItemSerializer,
    AddressSerializer,
    OrderSerializer,
    OrderItemSerializer,
    PaymentSerializer,
    CustomTokenObtainPairSerializer,
)

User = get_user_model()

# =========================
# REGISTER
# =========================
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "User created"}, status=201)


# =========================
# AUTH TOKEN
# =========================
class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


# =========================
# CATEGORY
# =========================
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer



# =========================
# PRODUCT
# =========================
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()   # ✅ OBLIGATOIRE
    serializer_class = ProductSerializer

    def get_queryset(self):
        return Product.objects.filter(is_active=True)

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save()


# =========================
# CART
# =========================
class CartViewSet(mixins.RetrieveModelMixin,
                 mixins.CreateModelMixin,
                 mixins.DestroyModelMixin,
                 viewsets.GenericViewSet):
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Crée automatiquement un panier s'il n'existe pas
        cart, created = Cart.objects.get_or_create(user=self.request.user)
        return Cart.objects.filter(user=self.request.user)

    def get_object(self):
        # Récupère ou crée un panier pour l'utilisateur connecté
        cart, created = Cart.objects.get_or_create(
            user=self.request.user,
            defaults={'user': self.request.user}
        )
        return cart

    @action(detail=False, methods=['get'])
    def mon_panier(self, request):
        """Endpoint personnalisé pour récupérer le panier de l'utilisateur connecté"""
        try:
            cart = self.get_object()
            serializer = self.get_serializer(cart)
            return Response(serializer.data)
        except Exception as e:
            print(f"Erreur lors de la récupération du panier: {str(e)}")
            return Response(
                {"error": "Une erreur est survenue lors de la récupération du panier"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )



# =========================
# CART ITEM
# =========================
class CartItemViewSet(mixins.CreateModelMixin,
                      mixins.UpdateModelMixin,
                      mixins.DestroyModelMixin,
                      mixins.ListModelMixin,
                      viewsets.GenericViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'id'
    
    def update(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            print(f"Mise à jour de l'article {instance.id} du panier {instance.cart.id}")
            
            # Vérifier que l'article appartient bien à l'utilisateur connecté
            if instance.cart.user != request.user:
                return Response(
                    {"error": "Vous n'êtes pas autorisé à modifier cet article"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Récupérer la quantité depuis la requête
            quantity = request.data.get('quantity') or request.data.get('quantite')
            if quantity is None:
                return Response(
                    {"error": "Le champ 'quantity' est requis"},
                    status=status.HTTP_400_BAD_REQUEST
                )
                
            try:
                quantity = int(quantity)
                if quantity < 1:
                    return Response(
                        {"error": "La quantité doit être supérieure à 0"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            except (ValueError, TypeError):
                return Response(
                    {"error": "La quantité doit être un nombre valide"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Mettre à jour directement la quantité
            instance.quantity = quantity
            instance.save()
            
            # Mettre à jour la date de modification du panier
            instance.cart.updated_at = timezone.now()
            instance.cart.save()
            
            # Sérialiser la réponse
            serializer = self.get_serializer(instance)
            return Response(serializer.data)
            
        except Exception as e:
            print(f"Erreur lors de la mise à jour de l'article du panier: {str(e)}")
            return Response(
                {"error": f"Erreur lors de la mise à jour: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def get_queryset(self):
        # Retourne uniquement les articles du panier de l'utilisateur connecté
        return CartItem.objects.filter(cart__user=self.request.user).select_related('product')

    def get_cart(self):
        """Récupère ou crée un panier pour l'utilisateur connecté"""
        cart, _ = Cart.objects.get_or_create(user=self.request.user)
        return cart
        
    def destroy(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            # Vérifier que l'article appartient bien à l'utilisateur connecté
            if instance.cart.user != request.user:
                return Response(
                    {"error": "Vous n'êtes pas autorisé à supprimer cet article"},
                    status=status.HTTP_403_FORBIDDEN
                )
            self.perform_destroy(instance)
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Exception as e:
            print(f"Erreur lors de la suppression de l'article: {str(e)}")
            return Response(
                {"error": "Une erreur est survenue lors de la suppression de l'article"},
                status=status.HTTP_400_BAD_REQUEST
            )

    def perform_create(self, serializer):
        try:
            print("=== Début de perform_create ===")
            print(f"Données reçues: {self.request.data}")
            
            # Vérifier que l'utilisateur est bien authentifié
            if not self.request.user.is_authenticated:
                raise serializers.ValidationError({"error": "Utilisateur non authentifié"})
            
            # Récupérer le panier (le crée s'il n'existe pas)
            cart = self.get_cart()
            print(f"Panier récupéré: {cart.id} pour l'utilisateur {cart.user_id}")
            
            # Récupérer les données du produit
            product_data = self.request.data
            
            # Gérer à la fois product_id et product.id selon ce qui est fourni
            product_id = product_data.get('product_id') or product_data.get('product')
            if isinstance(product_id, dict):
                product_id = product_id.get('id') or product_id.get('product')
            
            print(f"ID du produit extrait: {product_id}")
            
            if not product_id:
                raise serializers.ValidationError({"product_id": "L'ID du produit est requis"})
            
            # Vérifier que le produit existe et est actif
            try:
                product = Product.objects.get(id=product_id, is_active=True)
                print(f"Produit trouvé: {product.nom} (ID: {product.id})")
            except Product.DoesNotExist:
                print(f"Produit non trouvé avec l'ID: {product_id}")
                raise serializers.ValidationError({"product_id": "Produit introuvable ou inactif"})
            
            # Vérifier la quantité (par défaut à 1 si non spécifiée)
            quantity = 1
            if 'quantity' in product_data:
                try:
                    quantity = int(product_data.get('quantity', 1))
                    if quantity < 1:
                        quantity = 1
                except (ValueError, TypeError):
                    quantity = 1
            
            print(f"Quantité à ajouter: {quantity}")
            
            # Vérifier si le produit est déjà dans le panier
            existing_item = CartItem.objects.filter(
                cart=cart,
                product=product
            ).first()
            
            if existing_item:
                # Mettre à jour la quantité si l'article existe déjà
                existing_item.quantity += quantity
                existing_item.save()
                print(f"Quantité mise à jour pour le produit {product_id}: {existing_item.quantity}")
                serializer.instance = existing_item
            else:
                # Créer un nouvel article dans le panier
                new_item = CartItem.objects.create(
                    cart=cart,
                    product=product,
                    quantity=quantity
                )
                print(f"Nouvel article ajouté au panier: {product.nom} (x{quantity})")
                serializer.instance = new_item
            
            # Mettre à jour la date de modification du panier
            cart.save()
            print("=== Fin de perform_create avec succès ===")
            return serializer.instance
            
        except Exception as e:
            print(f"Erreur dans perform_create: {str(e)}")
            import traceback
            print(traceback.format_exc())
            raise

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
        
    def list(self, request, *args, **kwargs):
        # S'assure que le panier existe pour l'utilisateur
        cart = self.get_cart()
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'id': cart.id,
            'user': cart.user.id,
            'items': serializer.data,
            'created_at': cart.created_at,
            'updated_at': cart.updated_at
        })


# =========================
# ADDRESS  ✅ (ICI ÉTAIT L’ERREUR)
# =========================
class AddressViewSet(viewsets.ModelViewSet):
    queryset = Address.objects.all()   # ✅
    serializer_class = AddressSerializer

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)



# =========================
# ORDER
# =========================
class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()   # ✅
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)



class OrderItemViewSet(viewsets.ModelViewSet):
    queryset = OrderItem.objects.all()   # ✅
    serializer_class = OrderItemSerializer



# =========================
# PAYMENT
# =========================
class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()   # ✅
    serializer_class = PaymentSerializer
