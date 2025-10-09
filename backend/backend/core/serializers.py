from .models import CustomUser, Task, Bid
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password

# serializers convert data and format it for the frontend/ convert it to python objects
# link frontend and backend

class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ("id", "username", "email")

class UserRegistrationSerializer(serializers.ModelSerializer):
    password1 = serializers.CharField(write_only = True)
    password2 = serializers.CharField(write_only = True)
    class Meta:
        model = CustomUser
        fields = ("id", "username","email", "password1", "password2")
        extra_kwargs = {"password": {"write_only": True}}

    def validate(self, attrs):
        if attrs['password1'] != attrs['password2']:
            raise serializers.ValidationError("Passwords do not match!")

        validate_password(attrs["password1"])

        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password1")
        validated_data.pop("password2")

        return CustomUser.objects.create_user(password=password, **validated_data)

class UserLoginSerializer(serializers.Serializer):
    email = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        user = authenticate(**data)
        if user and user.is_active:
            return user
        raise serializers.ValidationError("Incorrect Credentials!")


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ('id', 'username', 'first_name', 'last_name')


class BidSerializer(serializers.ModelSerializer):

    freelancer = UserSerializer(read_only=True)

    class Meta:
        model = Bid
        fields = ('id', 'task', 'freelancer', 'price', 'comment', 'created_at')

        read_only_fields = ('id', 'freelancer', 'created_at')
        write_only_fields = ('task',)

       
    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Bid price must be a positive number.")
        return value


class TaskSerializer(serializers.ModelSerializer):

    poster = UserSerializer(read_only=True)
    bids = BidSerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = (
            'id', 'poster', 'title', 'description', 'budget',
            'location', 'status', 'created_at', 'due_date',
            'bids'
        )
