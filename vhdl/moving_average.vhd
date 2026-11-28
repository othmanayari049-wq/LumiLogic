library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity moving_average is
  port(clk, rst, valid : in std_logic;
       sample : in unsigned(7 downto 0);
       average : out unsigned(7 downto 0));
end entity;

architecture rtl of moving_average is
  type fifo_t is array (0 to 7) of unsigned(7 downto 0);
  signal fifo : fifo_t := (others => (others => '0'));
  signal sum_reg : unsigned(15 downto 0) := (others => '0');
begin
  process(clk)
    variable next_sum : unsigned(15 downto 0);
  begin
    if rising_edge(clk) then
      if rst = '1' then
        fifo <= (others => (others => '0'));
        sum_reg <= (others => '0');
      elsif valid = '1' then
        next_sum := sum_reg + resize(sample,16) - resize(fifo(0),16);
        sum_reg <= next_sum;
        for i in 0 to 6 loop
          fifo(i) <= fifo(i+1);
        end loop;
        fifo(7) <= sample;
      end if;
    end if;
  end process;
  average <= sum_reg(10 downto 3);
end architecture;
