from .models import *
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password

# serializers convert data and format it for the frontend/ convert it to python objects
# link frontend and backend

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 3


class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ("id", "username", "email", "phone_number", "profile_photo")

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
        email = data.get("email")
        password = data.get("password")
        user = authenticate(**data)
        
        if user and user.is_active:
            user.failed_login_attempts = 0
            user.save(update_fields=["failed_login_attempts"])
            return user

        else:
            try:
                u = CustomUser.objects.get(email=email)
                u.failed_login_attempts += 1
                if u.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
                    u.lock_account(minutes=LOCKOUT_MINUTES)
                else:
                    u.save(update_fields=["failed_login_attempts"])
            except CustomUser.DoesNotExist:
                pass  # ignore if user doesn't exist

        raise serializers.ValidationError("Incorrect Credentials!")
    
class UserUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)
    password_confirm = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = CustomUser
        fields = ("username", "email", "phone_number", "profile_photo", "password", "password_confirm")

    def validate(self, attrs):
        password = attrs.get("password")
        confirm = attrs.get("password_confirm")

        if password:
            if password != confirm:
                raise serializers.ValidationError({"password": "Passwords do not match."})
            validate_password(password)  # only call this if password exists

        phone_number = attrs.get("phone_number")
        if phone_number:
            if not phone_number.isdigit():
                raise serializers.ValidationError({"phone_number": "Phone number must contain only digits."})
            if len(phone_number) != 10:
                raise serializers.ValidationError({"phone_number": "Phone number must be exactly 10 digits."})

        return attrs


    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        validated_data.pop("password_confirm", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)  # securely hashes it
        instance.save()
        return instance

    
class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "name"]

class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        fields = ["id", "task", "file"]

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ('id', 'username', 'first_name', 'last_name', 'profile_photo')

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

class NestedTaskSerializer(serializers.ModelSerializer):
    poster = UserSerializer(read_only=True)
    bids = BidSerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = (
            'id', 'poster', 'title', 'description', 'budget',
            'location', 'status', 'created_at', 'due_date',
            'bids'
        )

class ModificationRequestSerializer(serializers.ModelSerializer):
    requested_by = UserSerializer(read_only=True)

    class Meta:
        model = ModificationRequest
        fields = '__all__'
        read_only_fields = ('status', 'requested_by', 'contract')

class NestedContractSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceContract
        fields = ('id', 'accepted_bid')

class ServiceContractSerializer(serializers.ModelSerializer):
    task = NestedTaskSerializer(read_only=True)
    poster = UserSerializer(read_only=True)
    freelancer = UserSerializer(read_only=True)
    modification_requests = ModificationRequestSerializer(many=True, read_only=True)

    class Meta:
        model = ServiceContract
        fields = (
            'id', 'task', 'accepted_bid', 'poster', 'freelancer',
            'agreed_price', 'created_at', 'modification_requests',
            'status'
        )

class TaskSerializer(serializers.ModelSerializer):
    poster = UserSerializer(read_only=True)
    bids = BidSerializer(many=True, read_only=True)
    contract = NestedContractSerializer(read_only=True)
    # For reads: tag objects
    tags = TagSerializer(many=True, read_only=True)
    # For writes: tag IDs
    tag_ids = serializers.PrimaryKeyRelatedField(
        queryset=Tag.objects.all(),
        write_only=True,
        many=True,
        source='tags'
    )
    attachments = AttachmentSerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = ["id", "poster", "title", "description",
        "budget", "location","latitude", "longitude","status","created_at",
        "due_date", "tags", "tag_ids", "attachments","bids","contract"]