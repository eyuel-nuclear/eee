<?php
include "security/auth.php";
include "config/db.php";

$id = $_SESSION['user'];

if(isset($_POST['transfer'])){
    $receiver = $_POST['receiver'];
    $amount = $_POST['amount'];

    $conn->query("UPDATE users SET balance=balance-$amount WHERE id=$id");
    $conn->query("UPDATE users SET balance=balance+$amount WHERE username='$receiver'");
    $conn->query("INSERT INTO transactions(user_id,type,amount,receiver) VALUES($id,'transfer',$amount,'$receiver')");

    echo "Transfer successful";
}
?>

<link rel="stylesheet" href="assets/style.css">

<div class="container">
<h2>Transfer Money</h2>
<form method="POST" onsubmit="return confirmTransfer() && validateAmount()">
<input name="receiver" placeholder="Receiver username" required>
<input type="number" id="amount" name="amount" placeholder="Amount" required>
<button name="transfer">Transfer</button>
</form>
<a href="dashboard.php">Back</a>
</div>

<script src="assets/script.js"></script>