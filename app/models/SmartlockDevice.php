<?php

class SmartlockDevice
{
    private $id;
    private $smartlockId;
    private $accountId;
    private $name;
    private $status; // New property for status

    public function __construct($id, $smartlockId, $accountId, $name, $status)
    {
        $this->id = $id;
        $this->smartlockId = $smartlockId;
        $this->accountId = $accountId;
        $this->name = $name;
        $this->status = $status;
    }

    public function getId()
    {
        return $this->id;
    }

    public function getSmartlockId()
    {
        return $this->smartlockId;
    }

    public function getAccountId()
    {
        return $this->accountId;
    }

    public function getName()
    {
        return $this->name;
    }

    public function getStatus() // New method to get status
    {
        return $this->status;
    }
}
