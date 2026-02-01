from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

# Import des modèles utilisés par les serializers
from .models import Category, Product, Cart, CartItem, Address, Order, OrderItem, Payment
from django.db.models import Sum

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password")

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email"),
            password=validated_data["password"]
        )
        return user


# Serializer utilisé spécifiquement pour l'inscription (RegisterView)
class RegisterSerializer(serializers.ModelSerializer):
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("username", "email", "password", "password2")
        extra_kwargs = {
            "password": {"write_only": True}
        }

    def validate(self, data):
        if data["password"] != data["password2"]:
            raise serializers.ValidationError("Passwords do not match")
        return data

    def create(self, validated_data):
        validated_data.pop("password2")
        user = User.objects.create_user(**validated_data)
        return user





class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = "__all__"


class ProductDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ('id', 'nom', 'prix', 'image')

class CartItemSerializer(serializers.ModelSerializer):
    cart = serializers.PrimaryKeyRelatedField(read_only=True)
    product = ProductDetailSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
        source='product',
        write_only=True
    )
    quantity = serializers.IntegerField(min_value=1, default=1)

    class Meta:
        model = CartItem
        fields = ("id", "cart", "product", "product_id", "quantity")
        read_only_fields = ('product',)

    def create(self, validated_data):
        cart = validated_data.get('cart')
        product = validated_data.get('product')
        quantity = validated_data.get('quantity', 1)
        
        # Vérifier si l'article existe déjà dans le panier
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )
        
        if not created:
            # Si l'article existe déjà, on met à jour la quantité
            cart_item.quantity += quantity
            cart_item.save()
        
        return cart_item



class CartSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()
    
    class Meta:
        model = Cart
        fields = ("id", "user", "created_at", "items", "total")
        read_only_fields = ("user", "created_at", "items", "total")
    
    def get_items(self, obj):
        from .serializers import CartItemSerializer
        items = obj.cartitem_set.all()
        return CartItemSerializer(items, many=True).data
    
    def get_total(self, obj):
        items = obj.cartitem_set.select_related('product').all()
        return sum(
            item.product.prix * item.quantity 
            for item in items 
            if hasattr(item, 'product') and item.product
        )


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = "__all__"


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = "__all__"


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order     # ✔️ Corrigé (avant = OrderItem ❌)
        fields = "__all__"



class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = "__all__"


# ---------- AUTH TOKEN (username ou email) ----------
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Permet la connexion avec username OU email.
    Si l'input contient un '@', on tente de retrouver l'utilisateur par email
    et on substitue son username avant de laisser SimpleJWT valider.
    """
    def validate(self, attrs):
        username_or_email = attrs.get("username")
        if username_or_email and "@" in username_or_email:
            try:
                user = User.objects.get(email=username_or_email)
                # Remplacer par le username réel pour l'auth
                attrs["username"] = user.username
            except User.DoesNotExist:
                pass  # on laissera l'erreur d'auth standard si l'email n'existe pas
        return super().validate(attrs)
